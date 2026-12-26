const crypto = require("crypto");
const { execFileSync } = require("child_process");
const fs = require("fs");
const os = require("os");
const path = require("path");
const { bundle } = require("@remotion/bundler");
const { renderMedia, renderStill } = require("@remotion/renderer");
const { detectHardwareCapabilities } = require("./media-tools");

function syncBinaryFile(srcPath, dstPath) {
  const st = fs.statSync(srcPath);
  if (fs.existsSync(dstPath)) {
    const dstSt = fs.statSync(dstPath);
    if (dstSt.size === st.size && Math.trunc(dstSt.mtimeMs) === Math.trunc(st.mtimeMs)) {
      return;
    }
  }
  fs.copyFileSync(srcPath, dstPath);
  fs.utimesSync(dstPath, st.atime, st.mtime);
}

/**
 * Prepare a hybrid Remotion binaries directory combining Remotion's compositor (`remotion.exe`)
 * with the host's full local FFmpeg/FFprobe so AMD (`h264_amf`) / Intel (`h264_qsv`) encoding works.
 */
function ensureRemotionHwBinariesDir(rootDir, hw) {
  if (
    !hw ||
    !hw.isFullFfmpegBuild ||
    (hw.preferredEncoder !== "h264_amf" && hw.preferredEncoder !== "h264_qsv")
  ) {
    return null;
  }
  if (!hw.ffmpegBin || !hw.ffprobeBin || !fs.existsSync(hw.ffmpegBin) || !fs.existsSync(hw.ffprobeBin)) {
    return null;
  }

  const ext = process.platform === "win32" ? ".exe" : "";
  const remotionScope = path.join(rootDir, "node_modules", "@remotion");
  if (!fs.existsSync(remotionScope)) return null;

  let compDir = null;
  for (const entry of fs.readdirSync(remotionScope, { withFileTypes: true })) {
    if (!entry.isDirectory() || !entry.name.startsWith("compositor-")) continue;
    const candidate = path.join(remotionScope, entry.name);
    if (fs.existsSync(path.join(candidate, `remotion${ext}`))) {
      compDir = candidate;
      break;
    }
  }
  if (!compDir) return null;

  const binDir = path.join(rootDir, ".remotion-tmp", "hw-bin");
  fs.mkdirSync(binDir, { recursive: true });

  try {
    for (const name of fs.readdirSync(compDir)) {
      if (name === `ffmpeg${ext}` || name === `ffprobe${ext}`) continue;
      const src = path.join(compDir, name);
      const dst = path.join(binDir, name);
      const st = fs.statSync(src);
      if (st.isDirectory()) continue;
      if (fs.existsSync(dst)) {
        const dstSt = fs.statSync(dst);
        if (dstSt.size === st.size && Math.trunc(dstSt.mtimeMs) === Math.trunc(st.mtimeMs)) continue;
        fs.rmSync(dst, { force: true });
      }
      try {
        fs.linkSync(src, dst);
      } catch {
        syncBinaryFile(src, dst);
      }
    }
    syncBinaryFile(hw.ffmpegBin, path.join(binDir, `ffmpeg${ext}`));
    syncBinaryFile(hw.ffprobeBin, path.join(binDir, `ffprobe${ext}`));
    return binDir;
  } catch {
    return null;
  }
}

function buildHardwareFfmpegOverride({ hwEncoder = null, isDraft = false, videoBitrate = "12M", keyframeExpr = null } = {}) {
  const useCustomEnc = hwEncoder === "h264_amf" || hwEncoder === "h264_qsv";
  if (!useCustomEnc && !keyframeExpr) return undefined;

  return ({ args }) => {
    // Guard: only modify the H.264 video encode invocation
    const isLibx264 = args.includes("libx264");
    const isH264 = isLibx264 || args.some((a) => /h264/i.test(a));
    if (!isH264) {
      return args;
    }

    const out = [];
    const lastIdx = args.length - 1;
    const skipNextFlags = new Set(["-crf", "-preset", "-b:v", "-maxrate", "-bufsize"]);
    const targetBr = isDraft ? "4M" : (videoBitrate || "12M");
    const targetMbps = parseFloat(String(targetBr)) || 12;
    const maxBr = isDraft ? "6M" : `${Math.round(targetMbps * 1.25)}M`;
    const bufBr = isDraft ? "12M" : `${Math.round(targetMbps * 2)}M`;

    for (let i = 0; i < lastIdx; i++) {
      const tok = args[i];
      if (useCustomEnc && tok === "-c:v" && args[i + 1] === "libx264") {
        if (hwEncoder === "h264_amf") {
          out.push(
            "-c:v",
            "h264_amf",
            "-usage",
            "transcoding",
            "-quality",
            "speed",
            "-rc",
            "vbr_peak",
            "-b:v",
            targetBr,
            "-maxrate",
            maxBr,
            "-bufsize",
            bufBr
          );
        } else {
          out.push("-c:v", "h264_qsv", "-preset", "faster", "-b:v", targetBr, "-maxrate", maxBr);
        }
        i += 1;
        continue;
      }
      if (useCustomEnc && skipNextFlags.has(tok)) {
        i += 1;
        continue;
      }
      out.push(tok);
    }

    if (keyframeExpr) {
      if (isLibx264 && !useCustomEnc) out.push("-sc_threshold", "0");
      out.push("-bf", "0", "-force_key_frames", keyframeExpr);
    }
    out.push(args[lastIdx]);
    return out;
  };
}

/**
 * Derive CPU, GPU, RAM, and Chromium settings tuned dynamically for this host PC:
 * - Scales safely from low-core/8GB laptops up to multi-core/GPU workstations
 * - Uses hardware ANGLE on Windows + `if-possible` GPU compositing unless --sw is set
 * - Exposes detected hardware FFmpeg encoder tier (`h264_nvenc`/`h264_qsv`/`h264_amf`/`libx264`)
 */
function computeHardwareRenderProfile({ rootDir = path.resolve(__dirname, "..", ".."), customConcurrency = null, customGl = null, swRender = false } = {}) {
  const hw = detectHardwareCapabilities(rootDir);

  const concurrency = customConcurrency || hw.renderConcurrency;
  const offthreadVideoThreads = hw.offthreadVideoThreads;

  const gl = customGl || (swRender ? "swangle" : process.platform === "win32" ? "angle" : undefined);
  const chromiumOptions = { enableMultiProcessOnLinux: true };
  if (gl) chromiumOptions.gl = gl;

  const hwBinDir = swRender ? null : ensureRemotionHwBinariesDir(rootDir, hw);
  const useCustomHwFfmpeg = Boolean(hwBinDir);

  return {
    tier: hw.tier,
    concurrency,
    chromeMode: "headless-shell",
    chromiumOptions,
    offthreadVideoThreads,
    offthreadVideoCacheSizeInBytes: hw.offthreadCacheMb * 1024 * 1024,
    mediaCacheSizeInBytes: hw.mediaCacheMb * 1024 * 1024,
    hardwareAcceleration: swRender ? "disable" : hw.remotionHardwareAcceleration,
    x264PresetFinal: hw.x264PresetFinal,
    x264PresetDraft: hw.x264PresetDraft,
    preferredEncoder: hw.preferredEncoder,
    isFullFfmpegBuild: hw.isFullFfmpegBuild,
    hwBinDir,
    useCustomHwFfmpeg,
    glLabel: gl || "default",
  };
}

function collectSourceFilesForHash(dir, result = []) {
  if (!fs.existsSync(dir)) return result;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      collectSourceFilesForHash(full, result);
    } else if (/\.(tsx?|jsx?|json|css|scss)$/i.test(entry.name)) {
      result.push(full);
    }
  }
  return result.sort();
}

function computeSrcCodeHash(rootDir) {
  const files = [
    ...collectSourceFilesForHash(path.join(rootDir, "src")),
    path.join(rootDir, "remotion.config.ts"),
    path.join(rootDir, "tsconfig.json"),
    path.join(rootDir, "package.json"),
  ];
  const h = crypto.createHash("sha256");
  for (const file of files) {
    if (!fs.existsSync(file)) continue;
    h.update(file.replace(/\\/g, "/"));
    h.update(fs.readFileSync(file));
  }
  return h.digest("hex").slice(0, 16);
}

/**
 * Recursively sync staged public assets into `<bundleDir>/public` using fast stat deltas,
 * avoiding full ~145MB-730MB directory copies whenever source bundles are reused.
 */
function syncDirDifferential(srcDir, dstDir) {
  fs.mkdirSync(dstDir, { recursive: true });
  const srcEntries = fs.readdirSync(srcDir, { withFileTypes: true });
  const srcNames = new Set(srcEntries.map((e) => e.name));

  // Remove stale entries inside bundle public/ only
  for (const existing of fs.readdirSync(dstDir, { withFileTypes: true })) {
    if (!srcNames.has(existing.name)) {
      fs.rmSync(path.join(dstDir, existing.name), { recursive: true, force: true });
    }
  }

  for (const entry of srcEntries) {
    const srcPath = path.join(srcDir, entry.name);
    const dstPath = path.join(dstDir, entry.name);
    const realStat = fs.statSync(srcPath); // follows directory junctions & symlinks safely
    if (realStat.isDirectory()) {
      syncDirDifferential(srcPath, dstPath);
    } else {
      let needCopy = true;
      if (fs.existsSync(dstPath)) {
        const dstStat = fs.statSync(dstPath);
        if (
          dstStat.size === realStat.size &&
          Math.trunc(dstStat.mtimeMs) === Math.trunc(realStat.mtimeMs)
        ) {
          needCopy = false;
        }
      }
      if (needCopy) {
        fs.copyFileSync(srcPath, dstPath);
        fs.utimesSync(dstPath, realStat.atime, realStat.mtime);
      }
    }
  }
}

/**
 * Persistent Webpack bundle cache under `.remotion-tmp/bundle-cache/app`.
 * When TypeScript/React/JSON code hasn't changed, skips the ~25s Webpack build entirely
 * and differentially syncs only modified episode assets (~20ms).
 */
async function resolveOptimizedBundle({ rootDir, stageDir, noBundleCache = false }) {
  const bundleDir = path.join(rootDir, ".remotion-tmp", "bundle-cache", "app");
  const metaPath = path.join(rootDir, ".remotion-tmp", "bundle-cache", "meta.json");
  const indexHtml = path.join(bundleDir, "index.html");
  const bundlePublic = path.join(bundleDir, "public");

  const srcCodeHash = computeSrcCodeHash(rootDir);
  let cachedHash = null;
  if (!noBundleCache && fs.existsSync(metaPath) && fs.existsSync(indexHtml)) {
    try {
      cachedHash = JSON.parse(fs.readFileSync(metaPath, "utf8")).srcCodeHash;
    } catch {
      cachedHash = null;
    }
  }

  if (cachedHash === srcCodeHash && fs.existsSync(bundlePublic)) {
    const tSync = Date.now();
    syncDirDifferential(stageDir, bundlePublic);
    console.log(
      `[BUNDLE CACHE HIT] Reused app bundle + synced public/ in ${Date.now() - tSync}ms (saved ~25s)`
    );
    return bundleDir;
  }

  const tBundle = Date.now();
  fs.mkdirSync(bundleDir, { recursive: true });
  // Clear old public dir inside bundle before Remotion copies stageDir cleanly
  if (fs.existsSync(bundlePublic)) {
    fs.rmSync(bundlePublic, { recursive: true, force: true });
  }

  const serveUrl = await bundle({
    entryPoint: path.join(rootDir, "src", "index.ts"),
    publicDir: stageDir,
    outDir: bundleDir,
    enableCaching: !noBundleCache,
  });

  fs.mkdirSync(path.dirname(metaPath), { recursive: true });
  fs.writeFileSync(
    metaPath,
    JSON.stringify({ srcCodeHash, updatedAt: new Date().toISOString() }, null, 2)
  );
  console.log(`[BUNDLE] Built persistent bundle in ${((Date.now() - tBundle) / 1000).toFixed(1)}s`);
  return serveUrl;
}

/**
 * Group adjacent dirty parts into contiguous frame ranges so we minimize Chromium
 * renderMedia() restarts, duplicate font downloads, and transition pre-decodes.
 */
function groupContiguousBatches(dirtyPlans) {
  if (dirtyPlans.length === 0) return [];
  const sorted = [...dirtyPlans].sort((a, b) => a.part.start - b.part.start);
  const batches = [[sorted[0]]];
  for (let i = 1; i < sorted.length; i++) {
    const prev = batches[batches.length - 1][batches[batches.length - 1].length - 1];
    const curr = sorted[i];
    if (curr.part.start === prev.part.end + 1) {
      batches[batches.length - 1].push(curr);
    } else {
      batches.push([curr]);
    }
  }
  return batches;
}

function verifyExactSplitPart(ffprobeBin, segPath, expectedFrames) {
  try {
    const out = execFileSync(
      ffprobeBin,
      [
        "-v",
        "error",
        "-select_streams",
        "v:0",
        "-show_entries",
        "stream=nb_frames:frame=pts_time,key_frame",
        "-read_intervals",
        "%+#1",
        "-of",
        "json",
        segPath,
      ],
      { encoding: "utf8" }
    );
    const parsed = JSON.parse(out);
    const nb = Number(parsed?.streams?.[0]?.nb_frames);
    const firstFrame = parsed?.frames?.[0];
    const isKeyframe = firstFrame && Number(firstFrame.key_frame) === 1;
    const ptsOk = firstFrame && Math.abs(Number(firstFrame.pts_time || 0)) < 0.005;
    return nb === expectedFrames && Boolean(isKeyframe) && Boolean(ptsOk);
  } catch {
    return false;
  }
}

function formatDurationMs(ms) {
  const totalSec = Math.max(0, ms / 1000);
  if (totalSec < 60) return `${totalSec.toFixed(1)}s`;
  const rounded = Math.round(totalSec);
  const mins = Math.floor(rounded / 60);
  const secs = rounded % 60;
  return `${mins}m ${String(secs).padStart(2, "0")}s`;
}

function makeProgressBar(pct, width = 12) {
  const clamped = Math.max(0, Math.min(100, pct));
  const filled = Math.round((clamped / 100) * width);
  return `[${"█".repeat(filled)}${"░".repeat(width - filled)}]`;
}

function formatPartLabel(part, totalScenes, compact = false) {
  const width = Math.max(2, totalScenes ? String(totalScenes).length : 2);
  const scNum = String(part.sceneId).padStart(width, "0");
  const sceneTag = totalScenes ? `Scene ${scNum}/${totalScenes}` : `Scene ${scNum}`;
  const subTag = part.subChunkCount > 1 ? ` (${part.subChunkIndex}/${part.subChunkCount})` : "";
  if (compact) {
    return `${sceneTag} | ${part.id}${subTag}`;
  }
  const chunkSuffix = part.subChunkCount > 1 ? ` ${part.subChunkIndex}/${part.subChunkCount}` : "";
  return `${sceneTag} | ${part.sceneName} (${part.id}${chunkSuffix})`;
}

/**
 * Shared stdout writer supporting smooth single-line TTY updates and clean milestone lines in logs.
 */
function createProgressWriter() {
  const isTTY = Boolean(process.stdout.isTTY);
  let inlineOpen = false;
  let lastDrawAt = 0;

  return {
    isTTY,
    writeLive(text, immediate = false) {
      if (!isTTY) return;
      const now = Date.now();
      if (!immediate && now - lastDrawAt < 120) return;
      lastDrawAt = now;
      const maxCols = Math.max(40, (process.stdout.columns || 100) - 1);
      process.stdout.write(`\r${text.slice(0, maxCols)}\x1b[K`);
      inlineOpen = true;
    },
    commitLine(text) {
      if (isTTY) {
        const maxCols = Math.max(40, (process.stdout.columns || 100) - 1);
        process.stdout.write(`\r${text.slice(0, maxCols)}\x1b[K\n`);
        inlineOpen = false;
        lastDrawAt = Date.now();
      } else {
        console.log(text);
      }
    },
    flushNewline() {
      if (isTTY && inlineOpen) {
        process.stdout.write("\n");
        inlineOpen = false;
      }
    },
  };
}

/**
 * Track and log rendering percentages scene-by-scene across single parts or contiguous batches.
 */
function createSceneProgressReporter({ items, totalScenes = null, batchStart, batchEnd }) {
  const writer = createProgressWriter();
  const isSinglePart = items.length === 1;
  const totalFrames = Math.max(1, batchEnd - batchStart + 1);
  const compactLabel = writer.isTTY && (process.stdout.columns || 100) < 96;
  const tStart = Date.now();

  let cumFrames = 0;
  const states = items.map((item) => {
    const dur = Math.max(1, item.part.durationFrames);
    const st = {
      item,
      label: formatPartLabel(item.part, totalScenes, compactLabel),
      dur,
      relStartCount: cumFrames,
      relEndCount: cumFrames + dur,
      startedAt: null,
      lastLogBucket: -1,
      lastLivePct: -1,
      doneCommitted: false,
    };
    cumFrames += dur;
    return st;
  });

  let cursorIdx = 0;
  let encodeBucket = -1;
  let encodeLivePct = -1;
  let finished = false;

  const logMilestoneOrLive = (state, pct, line, { forceCommit = false } = {}) => {
    if (forceCommit) {
      writer.commitLine(line);
      return;
    }
    if (writer.isTTY) {
      if (pct !== state.lastLivePct) {
        state.lastLivePct = pct;
        writer.writeLive(line, pct === 0);
      }
      return;
    }
    const bucket = pct === 0 ? 0 : Math.floor(pct / 25);
    if (bucket > state.lastLogBucket) {
      state.lastLogBucket = bucket;
      writer.commitLine(line);
    }
  };

  return {
    onProgress(p) {
      if (finished) return;
      const now = Date.now();
      const renderedFrames = Math.max(0, Number(p?.renderedFrames || 0));
      const encodedFrames = Math.max(0, Number(p?.encodedFrames || 0));
      const overallPct = Math.max(0, Math.min(100, Math.round(Number(p?.progress || 0) * 100)));
      const stage = p?.stitchStage || "encoding";
      const etaMs = Number(p?.renderEstimatedTime || 0);
      const etaSuffix = etaMs > 0 ? ` | ETA ${formatDurationMs(etaMs)}` : "";

      if (isSinglePart) {
        const st = states[0];
        if (!st.startedAt) st.startedAt = now;
        const pct = Math.min(99, overallPct);
        const frameDone = Math.min(st.dur, renderedFrames);
        const bar = writer.isTTY ? `${makeProgressBar(pct)} ` : "";
        const line = `  [${st.label}] ${bar}${String(pct).padStart(3)}% (${frameDone}/${st.dur}f | ${stage})${etaSuffix}`;
        logMilestoneOrLive(st, pct, line);
        return;
      }

      // Advance cleanly across any scenes whose rendered frame windows just completed
      while (cursorIdx < states.length && renderedFrames >= states[cursorIdx].relEndCount) {
        const doneState = states[cursorIdx];
        if (!doneState.startedAt) doneState.startedAt = now;
        if (!doneState.doneCommitted) {
          const bar = writer.isTTY ? `${makeProgressBar(100)} ` : "";
          const sceneElapsed = formatDurationMs(now - doneState.startedAt);
          const batchRenderPct =
            doneState.relEndCount >= totalFrames
              ? 100
              : Math.min(99, Math.floor((doneState.relEndCount / totalFrames) * 100));
          const doneLine = `  [${doneState.label}] ${bar}100% (${doneState.dur}/${doneState.dur}f) | Batch ${batchRenderPct}% | ${sceneElapsed}`;
          logMilestoneOrLive(doneState, 100, doneLine, { forceCommit: true });
          doneState.doneCommitted = true;
        }
        cursorIdx += 1;
        if (cursorIdx < states.length && !states[cursorIdx].startedAt) {
          states[cursorIdx].startedAt = now;
        }
      }

      if (cursorIdx < states.length) {
        const cur = states[cursorIdx];
        if (!cur.startedAt) cur.startedAt = now;
        const sceneDone = Math.max(0, Math.min(cur.dur, renderedFrames - cur.relStartCount));
        const scenePct = Math.min(99, Math.floor((sceneDone / cur.dur) * 100));
        const batchRenderPct = Math.min(99, Math.floor((renderedFrames / totalFrames) * 100));
        const bar = writer.isTTY ? `${makeProgressBar(scenePct)} ` : "";
        const curLine = `  [${cur.label}] ${bar}${String(scenePct).padStart(3)}% (${sceneDone}/${cur.dur}f) | Batch ${batchRenderPct}%${etaSuffix}`;
        logMilestoneOrLive(cur, scenePct, curLine);
      } else {
        const encPct = Math.min(99, overallPct);
        const bar = writer.isTTY ? `${makeProgressBar(encPct)} ` : "";
        const elapsed = formatDurationMs(now - tStart);
        const encLine = `  [BATCH ENCODE/MUX | ${states.length} scenes] ${bar}${String(encPct).padStart(3)}% (${encodedFrames}/${totalFrames}f enc | ${stage}) | ${elapsed}`;
        if (writer.isTTY) {
          if (encPct !== encodeLivePct) {
            encodeLivePct = encPct;
            writer.writeLive(encLine);
          }
        } else {
          const bucket = Math.floor(encPct / 25);
          if (bucket > encodeBucket && encPct >= 75) {
            encodeBucket = bucket;
            writer.commitLine(encLine);
          }
        }
      }
    },

    finish({ aborted = false } = {}) {
      if (finished) return;
      finished = true;
      if (aborted) {
        writer.flushNewline();
        return;
      }
      const elapsed = formatDurationMs(Date.now() - tStart);
      if (isSinglePart) {
        const st = states[0];
        if (!st.doneCommitted) {
          const bar = writer.isTTY ? `${makeProgressBar(100)} ` : "";
          writer.commitLine(`  [${st.label}] ${bar}100% (${st.dur}/${st.dur}f) | ${elapsed}`);
          st.doneCommitted = true;
        }
        return;
      }

      while (cursorIdx < states.length) {
        const st = states[cursorIdx];
        if (!st.doneCommitted) {
          const bar = writer.isTTY ? `${makeProgressBar(100)} ` : "";
          const batchRenderPct =
            st.relEndCount >= totalFrames
              ? 100
              : Math.min(99, Math.floor((st.relEndCount / totalFrames) * 100));
          writer.commitLine(
            `  [${st.label}] ${bar}100% (${st.dur}/${st.dur}f) | Batch ${batchRenderPct}%`
          );
          st.doneCommitted = true;
        }
        cursorIdx += 1;
      }
      const bar = writer.isTTY ? `${makeProgressBar(100)} ` : "";
      writer.commitLine(
        `  [BATCH ENCODE/MUX | ${states.length} scenes] ${bar}100% (${totalFrames}/${totalFrames}f) | ${elapsed}`
      );
    },
  };
}

/**
 * Simple percentage reporter for standalone passes such as audio rendering.
 */
function createStageProgressReporter(label) {
  const writer = createProgressWriter();
  const tStart = Date.now();
  let lastBucket = -1;
  let lastPct = -1;
  let finished = false;

  return {
    onProgress(p) {
      if (finished) return;
      const pct = Math.max(0, Math.min(99, Math.round(Number(p?.progress || 0) * 100)));
      const bar = writer.isTTY ? `${makeProgressBar(pct)} ` : "";
      const line = `  [${label}] ${bar}${String(pct).padStart(3)}%`;
      if (writer.isTTY) {
        if (pct !== lastPct) {
          lastPct = pct;
          writer.writeLive(line);
        }
      } else {
        const bucket = pct === 0 ? 0 : Math.floor(pct / 25);
        if (bucket > lastBucket) {
          lastBucket = bucket;
          writer.commitLine(line);
        }
      }
    },
    finish({ aborted = false } = {}) {
      if (finished) return;
      finished = true;
      if (aborted) {
        writer.flushNewline();
        return;
      }
      const bar = writer.isTTY ? `${makeProgressBar(100)} ` : "";
      writer.commitLine(`  [${label}] ${bar}100% | ${formatDurationMs(Date.now() - tStart)}`);
    },
  };
}

async function renderSinglePartWithProgress({
  item,
  totalScenes,
  composition,
  serveUrl,
  browser,
  renderOpts,
  hwOpts = {},
  singleOverride = null,
  fullSpanAudio = false,
  audioPath,
}) {
  const reporter = createSceneProgressReporter({
    items: [item],
    totalScenes,
    batchStart: item.part.start,
    batchEnd: item.part.end,
  });
  let ok = false;
  try {
    await renderMedia({
      ...renderOpts,
      ...hwOpts,
      composition,
      serveUrl,
      puppeteerInstance: browser,
      outputLocation: item.segPath,
      frameRange: [item.part.start, item.part.end],
      muted: !fullSpanAudio,
      separateAudioTo: fullSpanAudio ? audioPath : undefined,
      forSeamlessAacConcatenation: fullSpanAudio ? true : undefined,
      onProgress: (p) => reporter.onProgress(p),
      ...(singleOverride ? { ffmpegOverride: singleOverride } : {}),
      overwrite: true,
    });
    ok = true;
  } finally {
    reporter.finish({ aborted: !ok });
  }
}

/**
 * Render a contiguous batch of dirty parts in ONE Chromium pass, placing exact closed-GOP
 * IDR keyframes (`-bf 0 -sc_threshold 0 -force_key_frames`) at part boundaries,
 * piggybacking full `audio.aac` via `separateAudioTo` when spanning [0..totalFrames-1],
 * and splitting losslessly with exact `ffprobe` verification.
 */
async function renderDirtyBatch({
  batch,
  totalFrames,
  totalScenes = null,
  fps,
  needAudio,
  audioPath,
  ffmpegBin,
  ffprobeBin,
  composition,
  serveUrl,
  browser,
  renderOpts,
  cacheDir,
  hwEncoder = null,
  hwBinDir = null,
  isDraft = false,
  videoBitrate = "12M",
  disableBatchSplit = false,
  onPartDone,
}) {
  const useCustomHwFfmpeg = Boolean(hwBinDir && (hwEncoder === "h264_amf" || hwEncoder === "h264_qsv"));
  const hwOpts = useCustomHwFfmpeg ? { binariesDirectory: hwBinDir } : {};

  // Single isolated part -> direct render into cache segment
  if (batch.length === 1 || disableBatchSplit) {
    let audioDone = false;
    const singleOverride = buildHardwareFfmpegOverride({
      hwEncoder: useCustomHwFfmpeg ? hwEncoder : null,
      isDraft,
      videoBitrate,
    });
    for (const item of batch) {
      const pStart = Date.now();
      const fullSpanAudio =
        needAudio && !useCustomHwFfmpeg && item.part.start === 0 && item.part.end === totalFrames - 1;
      console.log(
        `[RENDER PART] ${item.part.id} (Scene ${item.part.sceneId}: ${item.part.sceneName}, f${item.part.start}..${item.part.end})...`
      );
      await renderSinglePartWithProgress({
        item,
        totalScenes,
        composition,
        serveUrl,
        browser,
        renderOpts,
        hwOpts,
        singleOverride,
        fullSpanAudio,
        audioPath,
      });
      if (fullSpanAudio) audioDone = true;
      onPartDone(item);
      console.log(`  [OK] ${item.part.id} rendered in ${((Date.now() - pStart) / 1000).toFixed(1)}s`);
    }
    return { audioRenderedInBatch: audioDone };
  }

  const batchStart = batch[0].part.start;
  const batchEnd = batch[batch.length - 1].part.end;
  // Separate audio.aac avoids libfdk_aac incompatibility when Gyan.FFmpeg handles GPU video encode
  const fullSpanAudio =
    needAudio && !useCustomHwFfmpeg && batchStart === 0 && batchEnd === totalFrames - 1;
  const tmpBatchPath = path.join(cacheDir, `_batch_${batchStart}_${batchEnd}.mp4`);

  const relKeyExpr = batch
    .map((item) => `eq(n,${item.part.start - batchStart})`)
    .join("+");

  const tBatch = Date.now();
  console.log(
    `[BATCH RENDER] ${batch.length} contiguous parts (${batch[0].part.id}..${batch[batch.length - 1].part.id}, f${batchStart}..${batchEnd}, audio=${fullSpanAudio ? "piggyback" : "skip"})...`
  );

  const batchReporter = createSceneProgressReporter({
    items: batch,
    totalScenes,
    batchStart,
    batchEnd,
  });
  let batchOk = false;
  try {
    await renderMedia({
      ...renderOpts,
      ...hwOpts,
      composition,
      serveUrl,
      puppeteerInstance: browser,
      outputLocation: tmpBatchPath,
      frameRange: [batchStart, batchEnd],
      muted: !fullSpanAudio,
      separateAudioTo: fullSpanAudio ? audioPath : undefined,
      forSeamlessAacConcatenation: fullSpanAudio ? true : undefined,
      onProgress: (p) => batchReporter.onProgress(p),
      ffmpegOverride: buildHardwareFfmpegOverride({
        hwEncoder: useCustomHwFfmpeg ? hwEncoder : null,
        isDraft,
        videoBitrate,
        keyframeExpr: `expr:${relKeyExpr}`,
      }),
      overwrite: true,
    });
    batchOk = true;
  } finally {
    batchReporter.finish({ aborted: !batchOk });
  }

  // Losslessly split the batch MP4 on exact closed-GOP IDR frames into part caches
  const fallbackItems = [];
  for (const item of batch) {
    const relStartSec = ((item.part.start - batchStart) / fps).toFixed(6);
    execFileSync(
      ffmpegBin,
      [
        "-y",
        "-ss",
        relStartSec,
        "-i",
        tmpBatchPath,
        "-frames:v",
        String(item.part.durationFrames),
        "-an",
        "-c:v",
        "copy",
        "-avoid_negative_ts",
        "make_zero",
        item.segPath,
      ],
      { stdio: "pipe" }
    );

    if (verifyExactSplitPart(ffprobeBin, item.segPath, item.part.durationFrames)) {
      onPartDone(item);
    } else {
      console.warn(
        `  [WARN] Split verify failed on ${item.part.id}, queueing exact single-part re-render`
      );
      fallbackItems.push(item);
    }
  }

  fs.rmSync(tmpBatchPath, { force: true });
  console.log(
    `  [OK] Batch (${batch.length} parts) rendered & split in ${((Date.now() - tBatch) / 1000).toFixed(1)}s`
  );

  if (fallbackItems.length > 0) {
    const singleOverride = buildHardwareFfmpegOverride({
      hwEncoder: useCustomHwFfmpeg ? hwEncoder : null,
      isDraft,
      videoBitrate,
    });
    for (const item of fallbackItems) {
      await renderSinglePartWithProgress({
        item,
        totalScenes,
        composition,
        serveUrl,
        browser,
        renderOpts,
        hwOpts,
        singleOverride,
      });
      onPartDone(item);
    }
  }

  return { audioRenderedInBatch: fullSpanAudio };
}

/**
 * Render QA stills in one fast browser pass reusing the cached bundle and staged folder.
 */
async function renderQaFramesFast({
  rootDir,
  epConfig,
  composition,
  serveUrl,
  browser,
  qaFrames,
  isDraft = false,
}) {
  const qaDir = path.join(rootDir, "out", "qa");
  fs.mkdirSync(qaDir, { recursive: true });
  const tQa = Date.now();
  const saved = [];

  for (const f of qaFrames) {
    const safeFrame = Math.max(0, Math.min(composition.durationInFrames - 1, f));
    const outPng = path.join(qaDir, `qa_${epConfig.slug}_f${String(safeFrame).padStart(4, "0")}.png`);
    await renderStill({
      composition,
      serveUrl,
      puppeteerInstance: browser,
      output: outPng,
      frame: safeFrame,
      imageFormat: "png",
      scale: isDraft ? 0.5 : 1,
      overwrite: true,
    });
    saved.push(path.relative(rootDir, outPng));
  }

  console.log(
    `[QA] Saved ${saved.length} stills in ${((Date.now() - tQa) / 1000).toFixed(1)}s: ${saved.join(", ")}`
  );
  return saved;
}

module.exports = {
  computeHardwareRenderProfile,
  createSceneProgressReporter,
  createStageProgressReporter,
  resolveOptimizedBundle,
  groupContiguousBatches,
  renderDirtyBatch,
  renderQaFramesFast,
};
