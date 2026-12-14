const crypto = require("crypto");
const { execFileSync } = require("child_process");
const fs = require("fs");
const os = require("os");
const path = require("path");
const { bundle } = require("@remotion/bundler");
const { renderMedia, renderStill } = require("@remotion/renderer");
const { detectHardwareCapabilities } = require("./media-tools");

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

/**
 * Render a contiguous batch of dirty parts in ONE Chromium pass, placing exact closed-GOP
 * IDR keyframes (`-bf 0 -sc_threshold 0 -force_key_frames`) at part boundaries,
 * piggybacking full `audio.aac` via `separateAudioTo` when spanning [0..totalFrames-1],
 * and splitting losslessly with exact `ffprobe` verification.
 */
async function renderDirtyBatch({
  batch,
  totalFrames,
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
  disableBatchSplit = false,
  onPartDone,
}) {
  // Single isolated part -> direct render into cache segment
  if (batch.length === 1 || disableBatchSplit) {
    let audioDone = false;
    for (const item of batch) {
      const pStart = Date.now();
      const fullSpanAudio =
        needAudio && item.part.start === 0 && item.part.end === totalFrames - 1;
      console.log(
        `[RENDER PART] ${item.part.id} (Scene ${item.part.sceneId}: ${item.part.sceneName}, f${item.part.start}..${item.part.end})...`
      );
      await renderMedia({
        ...renderOpts,
        composition,
        serveUrl,
        puppeteerInstance: browser,
        outputLocation: item.segPath,
        frameRange: [item.part.start, item.part.end],
        muted: !fullSpanAudio,
        separateAudioTo: fullSpanAudio ? audioPath : undefined,
        forSeamlessAacConcatenation: fullSpanAudio ? true : undefined,
        overwrite: true,
      });
      if (fullSpanAudio) audioDone = true;
      onPartDone(item);
      console.log(`  [OK] ${item.part.id} rendered in ${((Date.now() - pStart) / 1000).toFixed(1)}s`);
    }
    return { audioRenderedInBatch: audioDone };
  }

  const batchStart = batch[0].part.start;
  const batchEnd = batch[batch.length - 1].part.end;
  const fullSpanAudio =
    needAudio && batchStart === 0 && batchEnd === totalFrames - 1;
  const tmpBatchPath = path.join(cacheDir, `_batch_${batchStart}_${batchEnd}.mp4`);

  const relKeyExpr = batch
    .map((item) => `eq(n,${item.part.start - batchStart})`)
    .join("+");

  const tBatch = Date.now();
  console.log(
    `[BATCH RENDER] ${batch.length} contiguous parts (${batch[0].part.id}..${batch[batch.length - 1].part.id}, f${batchStart}..${batchEnd}, audio=${fullSpanAudio ? "piggyback" : "skip"})...`
  );

  await renderMedia({
    ...renderOpts,
    composition,
    serveUrl,
    puppeteerInstance: browser,
    outputLocation: tmpBatchPath,
    frameRange: [batchStart, batchEnd],
    muted: !fullSpanAudio,
    separateAudioTo: fullSpanAudio ? audioPath : undefined,
    forSeamlessAacConcatenation: fullSpanAudio ? true : undefined,
    ffmpegOverride: ({ args }) => {
      // Guard: only modify the H.264 video encode invocation
      const isLibx264 = args.includes("libx264");
      const isH264 = isLibx264 || args.some((a) => /h264/i.test(a));
      if (!isH264) return args;
      const next = [];
      for (let i = 0; i < args.length - 1; i++) next.push(args[i]);
      if (isLibx264) next.push("-sc_threshold", "0");
      next.push("-bf", "0", "-force_key_frames", `expr:${relKeyExpr}`);
      next.push(args[args.length - 1]);
      return next;
    },
    overwrite: true,
  });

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
    for (const item of fallbackItems) {
      await renderMedia({
        ...renderOpts,
        composition,
        serveUrl,
        puppeteerInstance: browser,
        outputLocation: item.segPath,
        frameRange: [item.part.start, item.part.end],
        muted: true,
        overwrite: true,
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
  resolveOptimizedBundle,
  groupContiguousBatches,
  renderDirtyBatch,
  renderQaFramesFast,
};
