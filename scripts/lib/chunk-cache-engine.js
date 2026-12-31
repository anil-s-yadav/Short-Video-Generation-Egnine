const crypto = require("crypto");
const { execFileSync } = require("child_process");
const fs = require("fs");
const path = require("path");
const {
  openBrowser,
  renderMedia,
  renderStill,
  selectComposition,
} = require("@remotion/renderer");
const {
  computeHardwareRenderProfile,
  createStageProgressReporter,
  groupContiguousBatches,
  renderDirtyBatch,
  renderQaFramesFast,
  resolveOptimizedBundle,
} = require("./fast-render-optimizer");
const { findSystemFfmpegBinaries } = require("./media-tools");

const CACHE_SCHEMA_VERSION = 2;

/**
 * Locate full system ffmpeg/ffprobe first, falling back to Remotion's compositor binary.
 */
function findMediaBinary(toolName, rootDir) {
  const sysBins = findSystemFfmpegBinaries(rootDir);
  if (toolName === "ffmpeg" && sysBins.ffmpegBin) return sysBins.ffmpegBin;
  if (toolName === "ffprobe" && sysBins.ffprobeBin) return sysBins.ffprobeBin;
  const ext = process.platform === "win32" ? ".exe" : "";
  const remotionDir = path.join(rootDir, "node_modules", "@remotion");
  if (fs.existsSync(remotionDir)) {
    for (const entry of fs.readdirSync(remotionDir)) {
      if (!entry.startsWith("compositor-")) continue;
      const candidate = path.join(remotionDir, entry, `${toolName}${ext}`);
      if (fs.existsSync(candidate)) return candidate;
    }
  }
  return `${toolName}${ext}`;
}

function getAllFiles(dir, result = []) {
  if (!fs.existsSync(dir)) return result;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      getAllFiles(full, result);
    } else {
      result.push(full);
    }
  }
  return result.sort();
}

function sha256Text(text) {
  return crypto.createHash("sha256").update(text).digest("hex").slice(0, 16);
}

function hashFileList(files) {
  const h = crypto.createHash("sha256");
  const sorted = [...new Set(files)].filter((f) => f && fs.existsSync(f)).sort();
  for (const file of sorted) {
    h.update(file.replace(/\\/g, "/"));
    h.update(fs.readFileSync(file));
  }
  return h.digest("hex").slice(0, 16);
}

function hashMediaFileStats(files) {
  const h = crypto.createHash("sha256");
  const sorted = [...new Set(files)].filter((f) => f && fs.existsSync(f)).sort();
  for (const file of sorted) {
    const st = fs.statSync(file);
    h.update(`${file.replace(/\\/g, "/")}:${st.size}:${Math.trunc(st.mtimeMs)}\n`);
  }
  return h.digest("hex").slice(0, 16);
}

/**
 * Parse CLI flags so any user/AI command works consistently on any PC.
 */
function parseCliFlags(args = process.argv.slice(2)) {
  const partTargets = new Set();
  const qaFrames = [];
  let fromPart = null;
  let maxPartFrames = null;
  let maxPartSec = null;
  let customConcurrency = null;
  let customGl = null;
  let preset = null;

  for (const arg of args) {
    if (arg.startsWith("--part=") || arg.startsWith("--parts=") || arg.startsWith("--scene=") || arg.startsWith("--scenes=")) {
      const raw = arg.split("=")[1] || "";
      for (const token of raw.split(",")) {
        const n = Number(token.trim());
        if (Number.isInteger(n) && n > 0) partTargets.add(n);
      }
    } else if (arg.startsWith("--qa=")) {
      const raw = arg.split("=")[1] || "";
      for (const token of raw.split(",")) {
        const f = Number(token.trim());
        if (Number.isInteger(f) && f >= 0) qaFrames.push(f);
      }
    } else if (arg.startsWith("--from-part=") || arg.startsWith("--from-scene=")) {
      const n = Number(arg.split("=")[1]);
      if (Number.isInteger(n) && n > 0) fromPart = n;
    } else if (arg.startsWith("--max-part-frames=")) {
      const n = Number(arg.split("=")[1]);
      if (Number.isFinite(n) && n > 0) maxPartFrames = Math.max(15, Math.round(n));
    } else if (arg.startsWith("--max-part-sec=")) {
      const s = Number(arg.split("=")[1]);
      if (Number.isFinite(s) && s > 0) maxPartSec = s;
    } else if (arg.startsWith("--concurrency=")) {
      const c = Number(arg.split("=")[1]);
      if (Number.isFinite(c) && c > 0) customConcurrency = Math.max(1, Math.round(c));
    } else if (arg.startsWith("--gl=")) {
      customGl = arg.split("=")[1] || null;
    } else if (arg.startsWith("--preset=")) {
      preset = arg.split("=")[1] || null;
    }
  }

  return {
    isDraft: args.includes("--draft"),
    forceAll: args.includes("--all"),
    forceAudio: args.includes("--audio") || args.includes("--all"),
    cleanCache: args.includes("--clean-cache"),
    statusOnly: args.includes("--status") || args.includes("--inspect-cache"),
    saveParts: !args.includes("--no-parts"),
    renderThumb: args.includes("--thumb") || args.includes("--thumb-only"),
    thumbOnly: args.includes("--thumb-only"),
    noBundleCache: args.includes("--no-bundle-cache"),
    noBatchSplit: args.includes("--no-batch"),
    swRender: args.includes("--sw"),
    qaOnly: args.includes("--qa-only"),
    qaFrames,
    partTargets,
    fromPart,
    maxPartFrames,
    maxPartSec,
    customConcurrency,
    customGl,
    preset,
  };
}

/**
 * Resolve multi-part chunk list from episode.config.json scenes.
 * By default 1 scene = 1 part (exact 1:1 edit->render map).
 * Optional --max-part-sec / --max-part-frames subdivides long scenes cleanly.
 */
function buildPartsPlan(epConfig, flags) {
  const fps = epConfig.fps || 30;
  const maxFrames =
    flags.maxPartFrames ||
    (flags.maxPartSec ? Math.max(15, Math.round(flags.maxPartSec * fps)) : null) ||
    epConfig.maxPartFrames ||
    (epConfig.maxPartSec ? Math.max(15, Math.round(epConfig.maxPartSec * fps)) : null);

  const parts = [];
  let partNum = 1;

  for (const scene of epConfig.scenes || []) {
    const sceneLen = scene.end - scene.start + 1;
    if (!maxFrames || sceneLen <= maxFrames) {
      parts.push({
        partNum,
        id: `part-${String(partNum).padStart(2, "0")}`,
        sceneId: scene.id,
        sceneName: scene.name,
        clip: scene.clip || null,
        start: scene.start,
        end: scene.end,
        durationFrames: sceneLen,
        subChunkIndex: 1,
        subChunkCount: 1,
      });
      partNum += 1;
      continue;
    }

    const subCount = Math.ceil(sceneLen / maxFrames);
    const step = Math.ceil(sceneLen / subCount);
    for (let s = 0; s < subCount; s++) {
      const subStart = scene.start + s * step;
      const subEnd = Math.min(scene.end, subStart + step - 1);
      if (subStart > scene.end) break;
      parts.push({
        partNum,
        id: `part-${String(partNum).padStart(2, "0")}`,
        sceneId: scene.id,
        sceneName: scene.name,
        clip: scene.clip || null,
        start: subStart,
        end: subEnd,
        durationFrames: subEnd - subStart + 1,
        subChunkIndex: s + 1,
        subChunkCount: subCount,
      });
      partNum += 1;
    }
  }

  return parts;
}

function isAudioHelperFile(filePath) {
  const base = path.basename(filePath);
  return (
    /^(voiceSegments|audio.*)\.tsx?$/i.test(base) ||
    /Sfx\.tsx$/i.test(base) ||
    filePath.includes(`${path.sep}audio${path.sep}`)
  );
}

/**
 * Strip *_BGM_DROPOUTS blocks from timeline.ts when hashing for video chunks so
 * audio ducking edits never invalidate visual scene caches.
 */
function readVideoFilteredHelper(filePath) {
  let content = fs.readFileSync(filePath, "utf8");
  if (path.basename(filePath) === "timeline.ts") {
    content = content.replace(
      /export\s+const\s+[A-Z0-9_]*BGM_DROPOUTS[\s\S]*?=\s*\[[\s\S]*?\];/g,
      "/* BGM_DROPOUTS_IGNORED_FOR_VIDEO */"
    );
  }
  if (/Short\.tsx$/i.test(path.basename(filePath))) {
    content = content
      .replace(/<AudioEngine\b[\s\S]*?\/>/g, "/* AUDIO_ENGINE_IGNORED_FOR_VIDEO */")
      .replace(/<IgnoreAudioTrack\b[\s\S]*?\/>/g, "/* AUDIO_TRACK_IGNORED_FOR_VIDEO */")
      .replace(/import\s*\{[^}]*\}\s*from\s*["']\.\/audio[^"']*["'];?/g, "/* AUDIO_IMPORT_IGNORED */")
      .replace(/<Sequence[^>]*layout=["']none["'][^>]*>[\s\S]*?<\/Sequence>/g, "/* AUDIO_SEQ_IGNORED */")
      .replace(/<Audio\b[^>\n]*?\/>/g, "/* AUDIO_IGNORED_FOR_VIDEO */");
  }
  return content;
}

function resolveImportCandidates(sourceFile, rootDir) {
  const content = fs.readFileSync(sourceFile, "utf8");
  const jsonPaths = new Set();
  const importRegex = /(?:from\s+|import\s*\(|require\s*\()\s*["']([^"']+)["']/g;
  let match;
  while ((match = importRegex.exec(content)) !== null) {
    const spec = match[1];
    if (!spec.startsWith(".")) continue;
    const base = path.resolve(path.dirname(sourceFile), spec);
    if (base.endsWith(".json") && fs.existsSync(base)) {
      jsonPaths.add(base);
    }
  }

  // Fallback for standard src/data/<slug>_timeline.json conventions
  const dataDir = path.join(rootDir, "src", "data");
  if (fs.existsSync(dataDir)) {
    for (const jsonRef of content.matchAll(/["']([^"']*data\/[^"']+\.json)["']/g)) {
      const candidate = path.resolve(path.dirname(sourceFile), jsonRef[1]);
      if (fs.existsSync(candidate)) jsonPaths.add(candidate);
    }
  }
  return [...jsonPaths];
}

function extractPublicAssetRefs(sourceFiles, rootDir, extraPaths = []) {
  const publicDir = path.join(rootDir, "public");
  const mediaExts = /\.(mp4|mov|webm|m4v|png|jpe?g|webp|svg|wav|mp3|aac|ogg|ttf|otf|woff2?)$/i;
  const videoImgExts = /\.(mp4|mov|webm|m4v|png|jpe?g|webp|svg|ttf|otf|woff2?)$/i;
  const audioExts = /\.(wav|mp3|aac|ogg)$/i;

  const visualAssets = new Set();
  const audioAssets = new Set();
  let usesSfxDir = false;
  let usesBgmDir = false;
  const bgmKeys = new Set();

  const recordAsset = (relRaw) => {
    const cleaned = relRaw.replace(/^\/+/, "");
    if (!mediaExts.test(cleaned)) return;
    const full = path.join(publicDir, cleaned);
    if (!fs.existsSync(full)) return;
    if (audioExts.test(cleaned)) {
      audioAssets.add(full);
    } else if (videoImgExts.test(cleaned)) {
      visualAssets.add(full);
    }
  };

  for (const p of extraPaths) {
    if (p) recordAsset(p);
  }

  for (const file of sourceFiles) {
    if (!file || !fs.existsSync(file)) continue;
    const content = fs.readFileSync(file, "utf8");

    if (/(Sfx\b|WidgetSfx|sfx\/|sfxMap|DarkPsychologyShort|"sfx"\s*:)/.test(content)) usesSfxDir = true;
    if (/(bgmKey|getBgmSrc|bgm\/|AudioEngine|DarkPsychologyShort|"bgmSwitches"\s*:)/.test(content)) usesBgmDir = true;

    for (const m of content.matchAll(/(?:bgmKey["']?\s*[:=]\s*|getBgmSrc\(\s*)["']([^"']+)["']/g)) {
      bgmKeys.add(m[1]);
    }
    for (const m of content.matchAll(/staticFile\(\s*["']([^"']+)["']\s*\)/g)) {
      recordAsset(m[1]);
    }
    for (const m of content.matchAll(/["']([a-z0-9_-]+\/[^"']+\.(?:mp4|mov|webm|png|jpe?g|webp|svg|wav|mp3|aac|ogg))["']/gi)) {
      recordAsset(m[1]);
    }
    // Any *Sfx component file="foo.wav" -> public/sfx/foo.wav
    for (const m of content.matchAll(/<[A-Za-z0-9_]*Sfx[^>]*file\s*=\s*["']([^"']+)["']/g)) {
      recordAsset(`sfx/${m[1]}`);
      usesSfxDir = true;
    }
    // WidgetSfx type="..." or file="..."
    for (const m of content.matchAll(/file\s*:\s*["']([^"']+\.(?:wav|mp3))["']/gi)) {
      if (m[1].includes("/")) recordAsset(m[1]);
      else recordAsset(`sfx/${m[1]}`);
    }
  }

  return {
    visualAssets: [...visualAssets],
    audioAssets: [...audioAssets],
    usesSfxDir,
    usesBgmDir,
    bgmKeys: [...bgmKeys],
  };
}

/**
 * Slice structured timeline JSONs (e.g. src/data/fraud_call_timeline.json) per frame window
 * so changing a caption word or cue in Part 6 does NOT invalidate Parts 1-5 or 7-8.
 */
function computeDataSliceSignature(jsonFiles, part, epConfig) {
  const h = crypto.createHash("sha256");
  const sorted = [...new Set(jsonFiles)].filter((f) => fs.existsSync(f)).sort();

  for (const jf of sorted) {
    h.update(jf.replace(/\\/g, "/"));
    const raw = fs.readFileSync(jf, "utf8");
    let parsed = null;
    try {
      parsed = JSON.parse(raw);
    } catch {
      h.update(raw);
      continue;
    }

    const isTimelineJson =
      parsed &&
      typeof parsed === "object" &&
      (Array.isArray(parsed.scenes) || Array.isArray(parsed.captions));

    if (!isTimelineJson) {
      h.update(raw);
      continue;
    }

    const sceneEntry = Array.isArray(parsed.scenes)
      ? parsed.scenes.find((s) => s.id === part.sceneId)
      : null;

    const overlappingCaptions = Array.isArray(parsed.captions)
      ? parsed.captions.filter(
          (c) =>
            typeof c.startFrame === "number" &&
            typeof c.endFrame === "number" &&
            c.endFrame >= part.start &&
            c.startFrame <= part.end
        )
      : [];

    const filteredCues = {};
    if (parsed.cues && typeof parsed.cues === "object") {
      const targetPrefix = `scene${part.sceneId}`;
      for (const [k, v] of Object.entries(parsed.cues)) {
        if (k === "totalFrames" || k === "totalDurationSec") continue;
        const sceneMatch = /^scene(\d+)/i.exec(k);
        if (!sceneMatch || k.toLowerCase().startsWith(targetPrefix)) {
          filteredCues[k] = v;
        }
      }
    }

    h.update(
      JSON.stringify({
        fps: parsed.fps ?? epConfig.fps,
        sceneEntry,
        overlappingCaptions,
        cues: filteredCues,
      })
    );
  }

  return h.digest("hex").slice(0, 16);
}

/**
 * Extract ONLY the target composition's registration block from src/Root.tsx so adding
 * new episodes to Root.tsx never invalidates older episodes' caches.
 */
function getRootCompositionSliceSignature(rootDir, compositionId) {
  const rootTsx = path.join(rootDir, "src", "Root.tsx");
  if (!fs.existsSync(rootTsx)) return "no-root";
  const content = fs.readFileSync(rootTsx, "utf8");
  const idx = content.indexOf(`id="${compositionId}"`);
  if (idx === -1) return sha256Text(content);
  const start = Math.max(0, content.lastIndexOf("<Composition", idx));
  const end = content.indexOf("/>", idx);
  if (end === -1) return sha256Text(content);
  return sha256Text(content.slice(start, end + 2));
}

function computeAudioSignature({
  rootDir,
  epScenesDir,
  masterFilePath,
  epConfig,
  allSceneHelpers,
  sceneFiles,
  dataJsonFiles,
}) {
  const h = crypto.createHash("sha256");

  // 1. Engine audio files
  const audioCore = [
    ...getAllFiles(path.join(rootDir, "src", "engine", "audio")),
    path.join(rootDir, "src", "components", "AudioLayer.tsx"),
    ...allSceneHelpers.filter((f) => isAudioHelperFile(f)),
  ];
  h.update(hashFileList(audioCore));

  // 2. Episode-level config & timeline audio controls (playbackRate, fps, totalFrames, dropouts)
  h.update(
    JSON.stringify({
      fps: epConfig.fps,
      totalFrames: epConfig.totalFrames,
      playbackRate: epConfig.playbackRate ?? 1.0,
    })
  );
  const timelineFile = path.join(epScenesDir, "timeline.ts");
  if (fs.existsSync(timelineFile)) {
    h.update(fs.readFileSync(timelineFile, "utf8"));
  }
  if (masterFilePath && fs.existsSync(masterFilePath)) {
    const mLines = fs
      .readFileSync(masterFilePath, "utf8")
      .split(/\r?\n/)
      .filter((l) => /(AudioEngine|<Audio|<Sequence|fraud_drone|sfx|bgm|playbackRate|totalFrames)/i.test(l));
    h.update(mLines.join("\n"));
  }

  // 3. External timeline JSON audio fields
  for (const jf of [...new Set(dataJsonFiles)].filter((f) => fs.existsSync(f)).sort()) {
    try {
      const parsed = JSON.parse(fs.readFileSync(jf, "utf8"));
      h.update(
        JSON.stringify({
          audioFile: parsed.audioFile,
          fps: parsed.fps,
          totalDurationSec: parsed.totalDurationSec,
          totalFrames: parsed.totalFrames,
          cues: parsed.cues,
          bgmSwitches: parsed.bgmSwitches || null,
          scenes: (parsed.scenes || []).map((s) => ({
            id: s.id,
            startFrame: s.startFrame,
            durationFrames: s.durationFrames,
            sfx: s.sfx || null,
          })),
        })
      );
    } catch {
      h.update(fs.readFileSync(jf, "utf8"));
    }
  }

  // 4. Scene SFX trigger lines & timings
  const audioPattern =
    /(AudioEngine|WidgetSfx|FraudSfx|<Audio|<Loop|playbackRate|bgmKey|bgmSrc|voiceover|dropouts|sfx=|file=|volume=|from=|durationInFrames=|CUES)/;
  for (const sf of sceneFiles.filter((f) => fs.existsSync(f)).sort()) {
    const lines = fs
      .readFileSync(sf, "utf8")
      .split(/\r?\n/)
      .filter((l) => audioPattern.test(l));
    h.update(`${path.basename(sf)}:${lines.join("\n")}\n`);
  }

  // 5. Actual public/ audio files stats (VO + referenced SFX + BGM)
  const slugPublicDir = path.join(rootDir, "public", epConfig.slug);
  const slugAudioFiles = fs.existsSync(slugPublicDir)
    ? getAllFiles(slugPublicDir).filter((f) => /\.(wav|mp3|aac|ogg)$/i.test(f))
    : [];
  const refs = extractPublicAssetRefs([masterFilePath, ...allSceneHelpers, ...sceneFiles, ...dataJsonFiles], rootDir);
  const sfxDir = path.join(rootDir, "public", "sfx");
  const allSfxIfUsed = refs.usesSfxDir && fs.existsSync(sfxDir) ? getAllFiles(sfxDir) : [];

  h.update(hashMediaFileStats([...slugAudioFiles, ...refs.audioAssets, ...allSfxIfUsed]));

  return h.digest("hex").slice(0, 16);
}

/**
 * Create fast OS directory junctions in .remotion-tmp/stage-<slug>
 * exposing ONLY this episode's public assets + needed SFX/BGM folders.
 */
function buildEpisodePublicStage({ rootDir, slug, epScenesDir, masterFilePath, sceneFiles, dataJsonFiles }) {
  const stageDir = path.join(rootDir, ".remotion-tmp", `stage-${slug}`);
  fs.mkdirSync(stageDir, { recursive: true });

  // Remove existing junctions/symlinks safely before recreating
  for (const entry of fs.readdirSync(stageDir)) {
    const full = path.join(stageDir, entry);
    try {
      fs.rmSync(full, { recursive: true, force: true });
    } catch {
      // Ignore cleanup lock
    }
  }

  const linkDir = (target, linkPath) => {
    if (!fs.existsSync(target)) return;
    const type = process.platform === "win32" ? "junction" : "dir";
    fs.symlinkSync(target, linkPath, type);
  };

  // Always expose episode folder and shared public/assets/ (bgm + sfx) when present
  linkDir(path.join(rootDir, "public", slug), path.join(stageDir, slug));
  if (fs.existsSync(path.join(rootDir, "public", "assets"))) {
    linkDir(path.join(rootDir, "public", "assets"), path.join(stageDir, "assets"));
  }

  const refs = extractPublicAssetRefs(
    [masterFilePath, ...getAllFiles(epScenesDir), ...sceneFiles, ...dataJsonFiles],
    rootDir
  );

  if (refs.usesSfxDir) {
    linkDir(path.join(rootDir, "public", "sfx"), path.join(stageDir, "sfx"));
  }

  if (refs.usesBgmDir) {
    const bgmDir = path.join(rootDir, "public", "bgm");
    const bgmMapPath = path.join(rootDir, "src", "engine", "audio", "bgmMap.ts");
    const stageBgmDir = path.join(stageDir, "bgm");
    if (refs.bgmKeys.length > 0 && fs.existsSync(bgmMapPath) && fs.existsSync(bgmDir)) {
      const bgmMapText = fs.readFileSync(bgmMapPath, "utf8");
      const matchedFiles = new Set();
      for (const key of refs.bgmKeys) {
        const re = new RegExp(`${key}[\\s\\S]*?bgm\\/([^"']+)["']`, "m");
        const m = re.exec(bgmMapText);
        if (m) matchedFiles.add(m[1]);
      }
      if (matchedFiles.size > 0) {
        fs.mkdirSync(stageBgmDir, { recursive: true });
        for (const f of matchedFiles) {
          const src = path.join(bgmDir, f);
          const dst = path.join(stageBgmDir, f);
          if (fs.existsSync(src)) fs.copyFileSync(src, dst);
        }
      } else {
        linkDir(bgmDir, stageBgmDir);
      }
    } else {
      linkDir(bgmDir, stageBgmDir);
    }
  }

  return stageDir;
}

function loadManifest(manifestPath) {
  if (!fs.existsSync(manifestPath)) {
    return { version: CACHE_SCHEMA_VERSION, parts: {}, audio: null };
  }
  try {
    const data = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
    if (data && data.version === CACHE_SCHEMA_VERSION && data.parts) {
      return data;
    }
  } catch {
    // Ignore corrupted cache manifest and rebuild cleanly
  }
  return { version: CACHE_SCHEMA_VERSION, parts: {}, audio: null };
}

function saveManifest(manifestPath, manifest) {
  fs.mkdirSync(path.dirname(manifestPath), { recursive: true });
  fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2));
}

/**
 * Playable multi-part MP4 export (`out/parts/<slug>/part-01_Scene01.mp4` ...).
 * Uses `-c:v copy` (0% video re-encode) + frame-accurate AAC slice from audio.aac.
 */
function exportPlayableParts({
  ffmpegBin,
  rootDir,
  epConfig,
  parts,
  cacheDir,
  audioPath,
  audioChanged,
  dirtyPartIds,
}) {
  const fps = epConfig.fps || 30;
  const partsOutDir = path.join(rootDir, "out", "parts", epConfig.slug);
  fs.mkdirSync(partsOutDir, { recursive: true });

  const exportedEntries = [];
  let updatedCount = 0;

  for (const part of parts) {
    const safeSceneName = part.sceneName.replace(/[^A-Za-z0-9_-]/g, "_");
    const suffix = part.subChunkCount > 1 ? `_c${part.subChunkIndex}` : "";
    const fileName = `${part.id}_${safeSceneName}${suffix}.mp4`;
    const outPartPath = path.join(partsOutDir, fileName);
    const cachePartPath = path.join(cacheDir, `${part.id}.mp4`);

    const startSec = (part.start / fps).toFixed(6);
    const durSec = (part.durationFrames / fps).toFixed(6);

    const needsMux =
      audioChanged || dirtyPartIds.has(part.id) || !fs.existsSync(outPartPath);

    if (needsMux && fs.existsSync(cachePartPath)) {
      const ffArgs = [
        "-y",
        "-i",
        cachePartPath,
        "-ss",
        startSec,
        "-t",
        durSec,
        "-i",
        audioPath,
        "-map",
        "0:v:0",
        "-map",
        "1:a:0",
        "-c:v",
        "copy",
        "-c:a",
        "aac",
        "-b:a",
        "192k",
        "-movflags",
        "+faststart",
        outPartPath,
      ];
      execFileSync(ffmpegBin, ffArgs, { stdio: "pipe" });
      updatedCount += 1;
    }

    exportedEntries.push({
      partNum: part.partNum,
      id: part.id,
      sceneId: part.sceneId,
      sceneName: part.sceneName,
      startFrame: part.start,
      endFrame: part.end,
      durationFrames: part.durationFrames,
      startSec: Number(startSec),
      durationSec: Number(durSec),
      file: fileName,
    });
  }

  // Prune stale part files if chunk count changed (e.g., toggled --max-part-sec)
  const expectedFiles = new Set([
    ...exportedEntries.map((e) => e.file),
    "parts-manifest.json",
  ]);
  for (const existing of fs.readdirSync(partsOutDir)) {
    if (!expectedFiles.has(existing)) {
      fs.rmSync(path.join(partsOutDir, existing), { force: true });
    }
  }

  fs.writeFileSync(
    path.join(partsOutDir, "parts-manifest.json"),
    JSON.stringify(
      {
        slug: epConfig.slug,
        compositionId: epConfig.compositionId,
        fps,
        totalFrames: epConfig.totalFrames,
        partsCount: parts.length,
        parts: exportedEntries,
      },
      null,
      2
    )
  );

  return { partsOutDir, updatedCount };
}

/**
 * Main entrypoint for incremental multi-part chunked caching & rendering.
 */
async function runChunkedRender({ root, epConfig, isDraft: forcedDraft = false, args = process.argv.slice(2) }) {
  const tStart = Date.now();
  const flags = parseCliFlags(args);
  const isDraft = forcedDraft || flags.isDraft;
  const modeTag = isDraft ? "draft" : "final";
  const fps = epConfig.fps || 30;
  const profile = computeHardwareRenderProfile({
    rootDir: root,
    customConcurrency: flags.customConcurrency,
    customGl: flags.customGl,
    swRender: flags.swRender,
  });
  const useCpuX264 = profile.hardwareAcceleration === "disable" && !profile.useCustomHwFfmpeg;
  const targetBitrate = epConfig.videoBitrate || "12M";
  const crf = useCpuX264 ? (isDraft ? 24 : 19) : undefined;
  const videoBitrate = useCpuX264 ? undefined : isDraft ? "4M" : targetBitrate;
  const jpegQuality = isDraft ? 78 : 90;
  const x264Preset = flags.preset || (isDraft ? profile.x264PresetDraft : profile.x264PresetFinal);

  const CACHE_DIR = path.join(root, ".render-cache", `${epConfig.slug}-${modeTag}`);
  const manifestPath = path.join(CACHE_DIR, "manifest.json");

  if (flags.cleanCache && fs.existsSync(CACHE_DIR)) {
    fs.rmSync(CACHE_DIR, { recursive: true, force: true });
    console.log(`[CACHE] Cleaned ${path.relative(root, CACHE_DIR)}`);
  }
  fs.mkdirSync(CACHE_DIR, { recursive: true });
  const manifest = loadManifest(manifestPath);

  const epScenesDir = path.join(root, "src", "scenes", epConfig.slug);
  const allEpFiles = getAllFiles(epScenesDir);
  const masterName =
    fs.readdirSync(epScenesDir).find((f) => f.endsWith("Short.tsx")) ||
    `${epConfig.compositionId}.tsx`;
  const masterFilePath = path.join(epScenesDir, masterName);

  const sceneFileSet = new Set(
    (epConfig.scenes || []).map((s) => path.join(epScenesDir, `${s.name}.tsx`))
  );
  const sceneFiles = allEpFiles.filter(
    (f) => sceneFileSet.has(f) || /Scene\d+.*\.(tsx|ts)$/i.test(path.basename(f))
  );
  const resolvedSceneSet = new Set(sceneFiles);
  const nonSceneHelpers = allEpFiles.filter(
    (f) =>
      !resolvedSceneSet.has(f) &&
      !/Thumb\.tsx$/i.test(path.basename(f)) &&
      !/^episode\.config\.json$/i.test(path.basename(f)) &&
      (f.endsWith(".ts") || f.endsWith(".tsx") || f.endsWith(".json"))
  );
  const visualHelpers = nonSceneHelpers.filter((f) => !isAudioHelperFile(f));

  // External JSON files (e.g. src/data/fraud_call_timeline.json)
  const dataJsonSet = new Set();
  for (const f of [...visualHelpers, ...sceneFiles, masterFilePath]) {
    if (!fs.existsSync(f)) continue;
    for (const jp of resolveImportCandidates(f, root)) {
      dataJsonSet.add(jp);
    }
  }
  const dataJsonFiles = [...dataJsonSet].sort();

  // Shared non-audio engine / components / styles
  const sharedEngineFiles = [
    ...getAllFiles(path.join(root, "src", "components")).filter(
      (f) => path.basename(f) !== "AudioLayer.tsx"
    ),
    ...getAllFiles(path.join(root, "src", "engine")).filter(
      (f) =>
        !f.includes(`${path.sep}audio${path.sep}`) &&
        path.basename(f) !== "ViralThumbnail.tsx"
    ),
    ...getAllFiles(path.join(root, "src", "styles")),
    path.join(root, "remotion.config.ts"),
    path.join(root, "tsconfig.json"),
  ];
  const engineSig =
    hashFileList(sharedEngineFiles) +
    "|" +
    getRootCompositionSliceSignature(root, epConfig.compositionId);

  const helperH = crypto.createHash("sha256");
  for (const hf of visualHelpers.sort()) {
    helperH.update(hf.replace(/\\/g, "/"));
    helperH.update(readVideoFilteredHelper(hf));
  }
  const sharedHelperSig = helperH.digest("hex").slice(0, 16);
  const globalVisualRefs = extractPublicAssetRefs([masterFilePath, ...visualHelpers], root);

  // Plan all parts and compute dirty states
  const parts = buildPartsPlan(epConfig, flags);
  const partPlans = [];
  const dirtyParts = [];

  for (const part of parts) {
    const sceneFile = path.join(epScenesDir, `${part.sceneName}.tsx`);
    const sceneSig = fs.existsSync(sceneFile) ? hashFileList([sceneFile]) : "missing";
    const metaSig = sha256Text(
      JSON.stringify({
        compositionId: epConfig.compositionId,
        fps,
        isDraft,
        crf,
        videoBitrate,
        jpegQuality,
        x264Preset,
        hardwareAcceleration: profile.hardwareAcceleration,
        videoEncoder: profile.useCustomHwFfmpeg ? profile.preferredEncoder : "bundled",
        sceneId: part.sceneId,
        name: part.sceneName,
        start: part.start,
        end: part.end,
        clip: part.clip,
        playbackRate: epConfig.playbackRate ?? 1.0,
      })
    );
    const dataSliceSig = computeDataSliceSignature(dataJsonFiles, part, epConfig);

    const sceneRefs = extractPublicAssetRefs(
      [sceneFile],
      root,
      (() => {
        const extra = [];
        if (part.clip) extra.push(part.clip);
        for (const jf of dataJsonFiles) {
          try {
            const parsed = JSON.parse(fs.readFileSync(jf, "utf8"));
            const sc = Array.isArray(parsed.scenes)
              ? parsed.scenes.find((s) => s.id === part.sceneId)
              : null;
            if (sc && sc.clip) extra.push(sc.clip);
          } catch {
            // ignore non-json
          }
        }
        return extra;
      })()
    );
    const assetSig = hashMediaFileStats([
      ...globalVisualRefs.visualAssets,
      ...sceneRefs.visualAssets,
    ]);

    const breakdown = {
      scene: sceneSig,
      helpers: sharedHelperSig,
      dataSlice: dataSliceSig,
      assets: assetSig,
      engine: engineSig,
      meta: metaSig,
    };
    const compositeHash = sha256Text(JSON.stringify(breakdown));
    const segPath = path.join(CACHE_DIR, `${part.id}.mp4`);
    const cached = manifest.parts[part.id];

    const reasons = [];
    if (flags.forceAll) reasons.push("flag:--all");
    if (flags.partTargets.has(part.partNum) || flags.partTargets.has(part.sceneId)) {
      reasons.push("flag:--part");
    }
    if (flags.fromPart && (part.partNum >= flags.fromPart || part.sceneId >= flags.fromPart)) {
      reasons.push(`flag:--from-part=${flags.fromPart}`);
    }
    if (!fs.existsSync(segPath)) reasons.push("missing-cache-file");
    if (!cached || cached.hash !== compositeHash) {
      if (!cached || !cached.breakdown) {
        reasons.push("new-part");
      } else {
        for (const key of Object.keys(breakdown)) {
          if (cached.breakdown[key] !== breakdown[key]) {
            reasons.push(`changed:${key}`);
          }
        }
        if (reasons.length === 0) reasons.push("hash-mismatch");
      }
    }

    const isDirty = reasons.length > 0;
    const planItem = { part, compositeHash, breakdown, segPath, isDirty, reasons };
    partPlans.push(planItem);
    if (isDirty) dirtyParts.push(planItem);
  }

  // Audio cache check
  const audioSig = computeAudioSignature({
    rootDir: root,
    epScenesDir,
    masterFilePath,
    epConfig,
    allSceneHelpers: nonSceneHelpers,
    sceneFiles,
    dataJsonFiles,
  });
  const audioPath = path.join(CACHE_DIR, "audio.aac");
  const audioReasons = [];
  if (flags.forceAudio) audioReasons.push("flag:--audio");
  if (!fs.existsSync(audioPath)) audioReasons.push("missing-audio-file");
  if (!manifest.audio || manifest.audio.hash !== audioSig) audioReasons.push("audio-changed");
  const needAudio = audioReasons.length > 0;

  // Print clean status summary
  console.log(
    `\n=== MULTI-PART CACHE ENGINE | ${epConfig.compositionId} (${modeTag.toUpperCase()}, ${fps}fps, ${parts.length} parts) ===`
  );
  for (const item of partPlans) {
    const tag = item.isDirty ? `DIRTY [${item.reasons.join(", ")}]` : "CACHE HIT";
    console.log(
      `  ${item.part.id} | Scene ${item.part.sceneId} (${item.part.sceneName}) f${item.part.start}..${item.part.end} (${item.part.durationFrames}f) -> ${tag}`
    );
  }
  console.log(
    `  audio.aac -> ${needAudio ? `DIRTY [${audioReasons.join(", ")}]` : "CACHE HIT"}`
  );

  if (flags.statusOnly) {
    console.log(
      `\n[STATUS] ${parts.length - dirtyParts.length}/${parts.length} parts cached, ${dirtyParts.length} dirty, audio=${needAudio ? "dirty" : "cached"}. Exiting (--status).`
    );
    return;
  }

  const ffmpegBin = findMediaBinary("ffmpeg", root);
  const ffprobeBin = findMediaBinary("ffprobe", root);
  const dirtyPartIds = new Set(dirtyParts.map((d) => d.part.id));
  const runVideoParts = !flags.qaOnly && !flags.thumbOnly ? dirtyParts : [];
  const runAudio = !flags.qaOnly && !flags.thumbOnly && needAudio;
  const needChromium =
    runVideoParts.length > 0 || runAudio || flags.renderThumb || flags.qaFrames.length > 0;

  // Only stage, resolve persistent bundle, & launch Chromium if work needs Chromium
  if (needChromium) {
    console.log(
      `\n[STAGE] Preparing multi-PC pipeline [tier=${profile.tier}, enc=${profile.preferredEncoder}, hw=${profile.hardwareAcceleration}, ffmpeg=${profile.useCustomHwFfmpeg ? "local-gpu" : "bundled"}, preset=${x264Preset}] (${runVideoParts.length} dirty parts, audio=${runAudio}, concurrency=${profile.concurrency}, gl=${profile.glLabel}, ovt=${profile.offthreadVideoThreads})...`
    );
    const stageDir = buildEpisodePublicStage({
      rootDir: root,
      slug: epConfig.slug,
      epScenesDir,
      masterFilePath,
      sceneFiles,
      dataJsonFiles,
    });

    const serveUrl = await resolveOptimizedBundle({
      rootDir: root,
      stageDir,
      noBundleCache: flags.noBundleCache,
    });

    const browser = await openBrowser("chrome", {
      chromiumOptions: profile.chromiumOptions,
      chromeMode: profile.chromeMode,
    });
    let audioRenderedInBatch = false;
    try {
      const composition = await selectComposition({
        serveUrl,
        id: epConfig.compositionId,
        puppeteerInstance: browser,
      });

      const renderOpts = {
        codec: "h264",
        imageFormat: "jpeg",
        jpegQuality,
        pixelFormat: "yuv420p",
        ...(crf !== undefined ? { crf } : { videoBitrate }),
        ...(useCpuX264 ? { x264Preset } : {}),
        scale: isDraft ? 0.5 : 1,
        concurrency: profile.concurrency,
        chromiumOptions: profile.chromiumOptions,
        chromeMode: profile.chromeMode,
        hardwareAcceleration: profile.hardwareAcceleration,
        offthreadVideoThreads: profile.offthreadVideoThreads,
        offthreadVideoCacheSizeInBytes: profile.offthreadVideoCacheSizeInBytes,
        mediaCacheSizeInBytes: profile.mediaCacheSizeInBytes,
      };

      const totalScenes = (epConfig.scenes || []).length;
      const batches = groupContiguousBatches(runVideoParts);
      for (const batch of batches) {
        const res = await renderDirtyBatch({
          batch,
          totalFrames: epConfig.totalFrames || composition.durationInFrames,
          totalScenes,
          fps,
          needAudio: runAudio && !audioRenderedInBatch,
          audioPath,
          ffmpegBin,
          ffprobeBin,
          composition,
          serveUrl,
          browser,
          renderOpts,
          cacheDir: CACHE_DIR,
          hwEncoder: profile.preferredEncoder,
          hwBinDir: profile.hwBinDir,
          isDraft,
          videoBitrate: targetBitrate,
          disableBatchSplit: flags.noBatchSplit,
          onPartDone: (item) => {
            manifest.parts[item.part.id] = {
              hash: item.compositeHash,
              breakdown: item.breakdown,
              sceneId: item.part.sceneId,
              name: item.part.sceneName,
              start: item.part.start,
              end: item.part.end,
            };
            saveManifest(manifestPath, manifest);
          },
        });
        if (res.audioRenderedInBatch) {
          audioRenderedInBatch = true;
          manifest.audio = { hash: audioSig };
          saveManifest(manifestPath, manifest);
          console.log(`  [AUDIO] Piggybacked clean audio.aac during full batch (0s extra pass)!`);
        }
      }

      if (runAudio && !audioRenderedInBatch) {
        const aStart = Date.now();
        console.log(`\n[AUDIO] Rendering clean AAC track for ${epConfig.compositionId}...`);
        const audioReporter = createStageProgressReporter(`AUDIO | ${epConfig.compositionId}`);
        let audioOk = false;
        try {
          await renderMedia({
            composition,
            serveUrl,
            puppeteerInstance: browser,
            outputLocation: audioPath,
            codec: "aac",
            concurrency: profile.concurrency,
            chromiumOptions: profile.chromiumOptions,
            chromeMode: profile.chromeMode,
            onProgress: (p) => audioReporter.onProgress(p),
            overwrite: true,
          });
          audioOk = true;
        } finally {
          audioReporter.finish({ aborted: !audioOk });
        }
        manifest.audio = { hash: audioSig };
        saveManifest(manifestPath, manifest);
        console.log(`  [OK] audio.aac rendered in ${((Date.now() - aStart) / 1000).toFixed(1)}s`);
      }

      if (flags.qaFrames.length > 0) {
        await renderQaFramesFast({
          rootDir: root,
          epConfig,
          composition,
          serveUrl,
          browser,
          qaFrames: flags.qaFrames,
          isDraft,
        });
      }

      if (flags.renderThumb && epConfig.thumbId) {
        const thumbComp = await selectComposition({
          serveUrl,
          id: epConfig.thumbId,
          puppeteerInstance: browser,
        });
        const thumbBase = epConfig.outFile
          ? epConfig.outFile.replace(/(_short|-short)?\.mp4$/i, "_thumb.png")
          : `${epConfig.slug}_thumb.png`;
        const thumbOut = path.join(root, "out", thumbBase);
        await renderStill({
          composition: thumbComp,
          serveUrl,
          puppeteerInstance: browser,
          output: thumbOut,
          frame: 0,
          imageFormat: "png",
          chromiumOptions: profile.chromiumOptions,
          scale: isDraft ? 0.5 : 1,
          overwrite: true,
        });
        console.log(`[THUMB] Saved ${path.relative(root, thumbOut)}`);
      }
    } finally {
      await browser.close({ silent: false });
    }
  } else {
    console.log(`\n[FAST SKIP] 100% parts + audio cached — skipping Webpack & Chrome!`);
  }

  if (flags.qaOnly || flags.thumbOnly) {
    console.log(
      `\n[DONE] ${flags.thumbOnly ? "Thumbnail" : "QA frames"} complete in ${((Date.now() - tStart) / 1000).toFixed(2)}s!`
    );
    return;
  }

  const outDir = path.join(root, "out");
  fs.mkdirSync(outDir, { recursive: true });

  const outBaseName = epConfig.outFile || `${epConfig.slug}.mp4`;
  const finalOutPath = isDraft
    ? path.join(outDir, outBaseName.replace(/\.mp4$/i, ".draft.mp4"))
    : path.join(outDir, outBaseName);

  // Export inspectable playable multi-part MP4s (`out/parts/<slug>/`)
  if (flags.saveParts) {
    const { partsOutDir, updatedCount } = exportPlayableParts({
      ffmpegBin,
      rootDir: root,
      epConfig,
      parts,
      cacheDir: CACHE_DIR,
      audioPath,
      audioChanged: needAudio,
      dirtyPartIds,
    });
    console.log(
      `[PARTS] ${parts.length} multi-part chunks synced in ${path.relative(root, partsOutDir)} (${updatedCount} updated)`
    );
  }

  // Re-stitch final full MP4 cleanly using lossless stream copy (`-c:v copy -c:a copy`)
  const concatTxtPath = path.join(CACHE_DIR, "concat.txt");
  const concatBody = partPlans
    .map((p) => `file '${p.segPath.replace(/\\/g, "/").replace(/'/g, "'\\''")}'`)
    .join("\n");
  fs.writeFileSync(concatTxtPath, concatBody + "\n");

  const exactDurSec = (
    (epConfig.totalFrames || parts[parts.length - 1].end + 1) /
    fps
  ).toFixed(6);

  const needFinalMux =
    dirtyParts.length > 0 || needAudio || !fs.existsSync(finalOutPath);
  if (needFinalMux) {
    console.log(`\n[MUX] Stitching ${parts.length} cached parts + audio.aac -> ${path.relative(root, finalOutPath)}...`);
    execFileSync(
      ffmpegBin,
      [
        "-y",
        "-f",
        "concat",
        "-safe",
        "0",
        "-i",
        concatTxtPath,
        "-i",
        audioPath,
        "-map",
        "0:v:0",
        "-map",
        "1:a:0",
        "-c:v",
        "copy",
        "-c:a",
        "copy",
        "-t",
        exactDurSec,
        "-shortest",
        "-movflags",
        "+faststart",
        finalOutPath,
      ],
      { stdio: "pipe" }
    );
  } else {
    console.log(`\n[MUX] ${path.relative(root, finalOutPath)} already up-to-date.`);
  }

  const totalSec = ((Date.now() - tStart) / 1000).toFixed(2);
  console.log(`\n[DONE] ${path.relative(root, finalOutPath)} ready in ${totalSec}s!`);
}

module.exports = {
  runChunkedRender,
  buildPartsPlan,
  parseCliFlags,
  findMediaBinary,
};
