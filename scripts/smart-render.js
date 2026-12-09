#!/usr/bin/env node
/**
 * Universal Incremental Scene-Cached Renderer (Multi-Episode, Single-Bundle Engine)
 *
 * Speed optimizations for fast re-editing:
 *   1. Pre-flight hash check before bundling (all-cached builds skip Webpack/Chrome completely)
 *   2. Smart audio signature hash: pure visual edits in Scene*.tsx reuse cached audio.aac
 *   3. Episode-scoped staged `publicDir` (junctions ONLY sfx/, bgm/, <slug>/ + refs)
 *   4. Single `bundle()` + single `openBrowser("chrome")` + `selectComposition()` shared across all dirty scenes
 *   5. Direct `ffmpeg.exe -c copy` scene concatenation & audio muxing
 *
 * Usage:
 *   npm run render -- electric-wire             # Smart-render only changed scenes
 *   npm run render -- electric-wire --draft     # Fast 540x960 ultrafast draft preview
 *   npm run render -- electric-wire --scene=2   # Force re-render Scene 2 only
 *   npm run render -- electric-wire --audio     # Force re-mix audio track
 *   npm run render -- electric-wire --all       # Force full re-render
 */

const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const crypto = require("node:crypto");
const { execFileSync } = require("node:child_process");

const { bundle } = require("@remotion/bundler");
const {
  openBrowser,
  renderMedia,
  selectComposition,
} = require("@remotion/renderer");

const ROOT = path.resolve(__dirname, "..");
const PUBLIC_ROOT = path.join(ROOT, "public");
const TEMP_DIR = path.join(ROOT, ".remotion-tmp");
const FFMPEG_BIN = path.join(
  ROOT,
  "node_modules",
  "@remotion",
  "compositor-win32-x64-msvc",
  "ffmpeg.exe"
);

const DOOM_MASK_LEGACY_CONFIG = {
  slug: "doom-mask",
  compositionId: "DoomMaskShort",
  outFile: "doom-mask-short.mp4",
  scenes: [
    { id: 1, name: "Scene1_HookDeal", start: 0, end: 539 },
    { id: 2, name: "Scene2_TrailerViewsCollage", start: 540, end: 1202 },
    { id: 3, name: "Scene3_MaskNeverRemoved", start: 1203, end: 1875 },
    { id: 4, name: "Scene4_ThreeReasonsInterrupt", start: 1876, end: 2174 },
    { id: 5, name: "Scene5_IronManTrap", start: 2175, end: 2952 },
    { id: 6, name: "Scene6_ComicFear", start: 2953, end: 3540 },
    { id: 7, name: "Scene7_ScarcityMarketing", start: 3541, end: 4495 },
    { id: 8, name: "Scene8_MasterstrokeVote", start: 4496, end: 5259 },
  ],
};

const args = process.argv.slice(2);
const slugArg = args.find((a) => !a.startsWith("--")) || "doom-mask";
const isDraft = args.includes("--draft");
const forceAll = args.includes("--all");
const forceAudio = args.includes("--audio") || forceAll;
const noStage = args.includes("--no-stage");
const sceneArg = args.find((a) => a.startsWith("--scene="));
const concArg = args.find((a) => a.startsWith("--concurrency="));

const defaultConc = Math.min(4, Math.max(2, Math.floor(os.cpus().length / 2)));
const concurrency = concArg
  ? Math.max(1, Number(concArg.split("=")[1]) || defaultConc)
  : defaultConc;

const forcedScenes = new Set(
  sceneArg
    ? sceneArg
        .replace("--scene=", "")
        .split(",")
        .map((n) => Number(n.trim()))
        .filter((n) => !Number.isNaN(n))
    : []
);

const configPath = path.join(ROOT, "src", "scenes", slugArg, "episode.config.json");
const epConfig = fs.existsSync(configPath)
  ? JSON.parse(fs.readFileSync(configPath, "utf8"))
  : slugArg === "doom-mask"
  ? DOOM_MASK_LEGACY_CONFIG
  : null;

if (!epConfig) {
  console.error(`Episode config not found: ${configPath}`);
  console.error(`Create an episode first with: npm run new:episode ${slugArg}`);
  process.exit(1);
}

const modeTag = isDraft ? "draft" : "final";
const CACHE_DIR = path.join(ROOT, ".render-cache", `${epConfig.slug}-${modeTag}`);
const baseOutName = epConfig.outFile || `${epConfig.slug}.mp4`;
const OUT_FILE = path.join(
  ROOT,
  "out",
  isDraft ? baseOutName.replace(/\.mp4$/i, "-draft.mp4") : baseOutName
);

function getAllFiles(dir) {
  if (!fs.existsSync(dir)) return [];
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...getAllFiles(full));
    else out.push(full);
  }
  return out;
}

function hashFiles(filePaths) {
  const h = crypto.createHash("sha256");
  for (const fp of [...filePaths].sort()) {
    if (fs.existsSync(fp)) {
      h.update(fp);
      h.update(fs.readFileSync(fp));
    }
  }
  return h.digest("hex").slice(0, 16);
}

/**
 * Decoupled audio signature: excludes visual-only scene code & captions
 * so visual edits inside Scene*.tsx hit cached audio.aac automatically.
 */
function computeAudioSignature({ epHelperFiles, masterFilePath, sceneFiles }) {
  const h = crypto.createHash("sha256");
  const audioCoreFiles = [
    ...getAllFiles(path.join(ROOT, "src", "engine", "audio")),
    ...epHelperFiles.filter((f) => !/captions/i.test(path.basename(f))),
  ];
  if (masterFilePath && fs.existsSync(masterFilePath)) {
    audioCoreFiles.push(masterFilePath);
  }
  for (const fp of [...audioCoreFiles].sort()) {
    if (fs.existsSync(fp)) {
      h.update(fp);
      h.update(fs.readFileSync(fp));
    }
  }

  // Extract only audio-affecting lines from Scene*.tsx files
  const audioPattern =
    /(AudioEngine|WidgetSfx|<Audio|<Loop|playbackRate|bgmKey|bgmSrc|voiceover|dropouts|sfx=|volume=|from=|durationInFrames=)/;
  for (const sf of [...sceneFiles].sort()) {
    if (!fs.existsSync(sf)) continue;
    const lines = fs
      .readFileSync(sf, "utf8")
      .split(/\r?\n/)
      .filter((line) => audioPattern.test(line))
      .join("\n");
    h.update(sf);
    h.update(lines);
  }
  return h.digest("hex").slice(0, 16);
}

/**
 * Stages a minimal virtual publicDir containing directory junctions ONLY for
 * directories actually used by this episode (sfx, bgm, <slug>, plus any referenced folders).
 */
function buildEpisodePublicStage(slug, scanFiles) {
  if (noStage || !fs.existsSync(PUBLIC_ROOT)) return PUBLIC_ROOT;
  const stageDir = path.join(TEMP_DIR, `stage-${slug}`);
  fs.rmSync(stageDir, { recursive: true, force: true });
  fs.mkdirSync(stageDir, { recursive: true });

  const needed = new Set(["bgm", "sfx", slug]);
  if (Array.isArray(epConfig.sharedAssetDirs)) {
    for (const d of epConfig.sharedAssetDirs) needed.add(d);
  }

  const refRegex = /["'`]([a-z0-9_-]+)\//gi;
  for (const fp of scanFiles) {
    if (!fs.existsSync(fp)) continue;
    const txt = fs.readFileSync(fp, "utf8");
    let m;
    while ((m = refRegex.exec(txt)) !== null) {
      const folder = m[1];
      if (fs.existsSync(path.join(PUBLIC_ROOT, folder))) {
        needed.add(folder);
      }
    }
  }

  try {
    for (const folder of needed) {
      const srcSub = path.join(PUBLIC_ROOT, folder);
      const linkSub = path.join(stageDir, folder);
      if (fs.existsSync(srcSub) && !fs.existsSync(linkSub)) {
        fs.symlinkSync(srcSub, linkSub, process.platform === "win32" ? "junction" : "dir");
      }
    }
    console.log(`[STAGE] Public dirs scoped to: ${[...needed].sort().join(", ")}`);
    return stageDir;
  } catch (err) {
    console.warn(`[STAGE] Junction unavailable (${err.message}); falling back to full public/.`);
    return PUBLIC_ROOT;
  }
}

function runFfmpeg(ffmpegArgs) {
  const bin = fs.existsSync(FFMPEG_BIN) ? FFMPEG_BIN : "ffmpeg";
  execFileSync(bin, ffmpegArgs, { cwd: ROOT, stdio: "inherit" });
}

async function main() {
  const t0 = Date.now();
  fs.mkdirSync(CACHE_DIR, { recursive: true });
  fs.mkdirSync(TEMP_DIR, { recursive: true });
  fs.mkdirSync(path.dirname(OUT_FILE), { recursive: true });

  const manifestPath = path.join(CACHE_DIR, "manifest.json");
  const manifest = fs.existsSync(manifestPath)
    ? JSON.parse(fs.readFileSync(manifestPath, "utf8"))
    : { scenes: {}, audio: "" };

  // Delegate to upgraded Multi-Part Chunked Cache Engine (v2)
  const { runChunkedRender } = require("./lib/chunk-cache-engine");
  return await runChunkedRender({
    root: ROOT,
    epConfig,
    isDraft,
    args: process.argv.slice(2),
  });

  const epScenesDir = path.join(ROOT, "src", "scenes", epConfig.slug);
  const masterName =
    fs.readdirSync(epScenesDir).find((f) => f.endsWith("Short.tsx")) ||
    `${epConfig.compositionId}.tsx`;
  const masterFilePath = path.join(epScenesDir, masterName);

  const epHelperFiles = getAllFiles(epScenesDir).filter(
    (f) => !f.includes("Scene") && (f.endsWith(".ts") || f.endsWith(".tsx") || f.endsWith(".json"))
  );

  const sharedFiles = [
    ...getAllFiles(path.join(ROOT, "src", "components")),
    ...getAllFiles(path.join(ROOT, "src", "engine")).filter(
      (f) => !f.includes(`${path.sep}audio${path.sep}`)
    ),
    ...getAllFiles(path.join(ROOT, "src", "styles")),
    ...epHelperFiles,
  ];

  // 1. Plan dirty scenes & audio BEFORE bundling or launching Chromium
  const dirtyScenes = [];
  for (const scene of epConfig.scenes) {
    const sceneFile = path.join(epScenesDir, `${scene.name}.tsx`);
    const sceneHash = hashFiles([sceneFile, ...sharedFiles]);
    const segPath = path.join(CACHE_DIR, `scene-${scene.id}.mp4`);

    const needsRender =
      forceAll ||
      forcedScenes.has(scene.id) ||
      !fs.existsSync(segPath) ||
      manifest.scenes[scene.id] !== sceneHash;

    if (!needsRender) {
      console.log(`[CACHE HIT] ${epConfig.slug} Scene ${scene.id} (${scene.name}) -> reusing`);
    } else {
      dirtyScenes.push({ scene, sceneHash, segPath });
    }
  }

  const audioPath = path.join(CACHE_DIR, "audio.aac");
  const sceneFiles = epConfig.scenes.map((s) => path.join(epScenesDir, `${s.name}.tsx`));
  const audioHash = computeAudioSignature({
    epHelperFiles,
    masterFilePath,
    sceneFiles,
  });

  let hasAudio = fs.existsSync(audioPath);
  const needsAudio = forceAudio || !hasAudio || manifest.audio !== audioHash;
  if (!needsAudio) {
    console.log("[CACHE HIT] Audio track unchanged -> reusing");
  }

  // 2. Only bundle & open Chromium ONCE if at least one scene or audio track is dirty
  if (dirtyScenes.length > 0 || needsAudio) {
    const stageScan = [
      ...getAllFiles(epScenesDir),
      ...getAllFiles(path.join(ROOT, "src", "engine", "audio")),
    ];
    const stagedPublicDir = buildEpisodePublicStage(epConfig.slug, stageScan);

    console.log(`\n[BUNDLE] Building once (${dirtyScenes.length} dirty scene(s), audio=${needsAudio ? "yes" : "cached"})...`);
    const serveUrl = await bundle({
      entryPoint: path.join(ROOT, "src", "index.ts"),
      publicDir: stagedPublicDir,
      enableCaching: true,
    });

    const glArg = args.find((a) => a.startsWith("--gl="));
    const chromiumOptions = glArg ? { gl: glArg.split("=")[1] } : {};
    const browser = await openBrowser("chrome", { chromiumOptions });

    try {
      const composition = await selectComposition({
        serveUrl,
        id: epConfig.compositionId,
        puppeteerInstance: browser,
        chromiumOptions,
      });

      for (const item of dirtyScenes) {
        const { scene, sceneHash, segPath } = item;
        console.log(
          `\n[RENDER:${modeTag.toUpperCase()}] Scene ${scene.id} (${scene.name}, frames ${scene.start}-${scene.end}, conc=${concurrency})...`
        );
        let lastPct = -10;
        await renderMedia({
          composition,
          serveUrl,
          puppeteerInstance: browser,
          outputLocation: segPath,
          frameRange: [scene.start, scene.end],
          muted: true,
          codec: "h264",
          imageFormat: "jpeg",
          pixelFormat: "yuv420p",
          x264Preset: isDraft ? "ultrafast" : "veryfast",
          crf: isDraft ? 24 : 18,
          scale: isDraft ? 0.5 : 1,
          concurrency,
          chromiumOptions,
          overwrite: true,
          onProgress: ({ progress }) => {
            const pct = Math.floor(progress * 100);
            if (pct >= lastPct + 20 || pct === 100) {
              lastPct = pct;
              process.stdout.write(`  Scene ${scene.id}: ${pct}%\n`);
            }
          },
        });
        manifest.scenes[scene.id] = sceneHash;
        fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2));
      }

      if (needsAudio) {
        console.log(`\n[AUDIO] Mixing audio track for ${epConfig.compositionId}...`);
        try {
          await renderMedia({
            composition,
            serveUrl,
            puppeteerInstance: browser,
            outputLocation: audioPath,
            codec: "aac",
            concurrency,
            chromiumOptions,
            overwrite: true,
          });
          hasAudio = fs.existsSync(audioPath);
          manifest.audio = audioHash;
          fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2));
        } catch (err) {
          hasAudio = false;
          console.log(`[AUDIO] Skipped audio mix (${err.message}); producing video-only MP4.`);
        }
      }
    } finally {
      await browser.close({ silent: true });
    }
  }

  // 3. Concat scene MP4 segments & mux audio cleanly
  const concatListPath = path.join(CACHE_DIR, "concat.txt");
  const concatLines = epConfig.scenes.map((s) => `file 'scene-${s.id}.mp4'`).join("\n");
  fs.writeFileSync(concatListPath, concatLines, "utf8");

  const videoOnlyPath = path.join(CACHE_DIR, "video-concat.mp4");
  console.log("\n[MUX] Concatenating cached scenes...");
  runFfmpeg(["-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", concatListPath, "-c", "copy", videoOnlyPath]);

  if (hasAudio) {
    runFfmpeg([
      "-y",
      "-loglevel",
      "error",
      "-i",
      videoOnlyPath,
      "-i",
      audioPath,
      "-c:v",
      "copy",
      "-c:a",
      "copy",
      "-shortest",
      "-movflags",
      "+faststart",
      OUT_FILE,
    ]);
  } else {
    fs.copyFileSync(videoOnlyPath, OUT_FILE);
  }

  fs.rmSync(TEMP_DIR, { recursive: true, force: true });
  const elapsedSec = ((Date.now() - t0) / 1000).toFixed(1);
  console.log(`\n[DONE] Built ${OUT_FILE} in ${elapsedSec}s`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
