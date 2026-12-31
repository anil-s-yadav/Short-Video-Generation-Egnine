#!/usr/bin/env node
/**
 * 3-Frame Shot Contact Sheet Preview Renderer (start, mid, end -> hstack PNG).
 *
 * Usage:
 *   node scripts/render_shot_preview.mjs <CompositionId> <startFrame> <endFrame> <outputPngPath>
 *
 * Renders `startFrame + 3`, `midFrame`, and `endFrame - 3` via `npx remotion still`,
 * then stitches them side-by-side cleanly using full FFmpeg `hstack` for rapid QA
 * against the 8 Loser Bans before moving to the next shot.
 */

import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");

const [, , compositionId, startArg, endArg, outputArg] = process.argv;

if (!compositionId || startArg === undefined || endArg === undefined || !outputArg) {
  console.error(
    "Usage: node scripts/render_shot_preview.mjs <CompositionId> <startFrame> <endFrame> <outputPngPath>"
  );
  process.exit(1);
}

const startFrame = Number.parseInt(startArg, 10);
const endFrame = Number.parseInt(endArg, 10);
if (!Number.isFinite(startFrame) || !Number.isFinite(endFrame) || endFrame < startFrame) {
  console.error(`[ERROR] Invalid frame range: start=${startArg}, end=${endArg}`);
  process.exit(1);
}

const span = endFrame - startFrame;
const fStart = span >= 6 ? startFrame + 3 : startFrame;
const fMid = Math.round((startFrame + endFrame) / 2);
const fEnd = span >= 6 ? endFrame - 3 : endFrame;

const outPng = path.isAbsolute(outputArg) ? outputArg : path.join(ROOT, outputArg);
const outDir = path.dirname(outPng);
fs.mkdirSync(outDir, { recursive: true });

const tmpDir = path.join(outDir, `_tmp_${compositionId}_${startFrame}_${endFrame}`);
fs.mkdirSync(tmpDir, { recursive: true });

const frameJobs = [
  { tag: "start", frame: fStart, path: path.join(tmpDir, "01_start.png") },
  { tag: "mid", frame: fMid, path: path.join(tmpDir, "02_mid.png") },
  { tag: "end", frame: fEnd, path: path.join(tmpDir, "03_end.png") },
];

const localRemotionCli = path.join(ROOT, "node_modules", "@remotion", "cli", "remotion-cli.js");
const useLocalCli = fs.existsSync(localRemotionCli);
const npxBin = process.platform === "win32" ? "npx.cmd" : "npx";

try {
  for (const job of frameJobs) {
    console.log(`[PREVIEW] Rendering ${compositionId} ${job.tag} frame ${job.frame}...`);
    const stillArgs = [
      "still",
      "src/index.ts",
      compositionId,
      job.path,
      `--frame=${job.frame}`,
      "--image-format=png",
      "--overwrite",
    ];
    const res = useLocalCli
      ? spawnSync(process.execPath, [localRemotionCli, ...stillArgs], {
          cwd: ROOT,
          stdio: "inherit",
        })
      : spawnSync(npxBin, ["remotion", ...stillArgs], {
          cwd: ROOT,
          stdio: "inherit",
        });
    if (res.status !== 0 || !fs.existsSync(job.path)) {
      throw new Error(`remotion still failed for frame ${job.frame} (exit ${res.status})`);
    }
  }

  let ffmpegBin = "ffmpeg";
  try {
    const { findSystemFfmpegBinaries } = require(path.join(ROOT, "scripts", "lib", "media-tools.js"));
    const bins = findSystemFfmpegBinaries(ROOT);
    if (bins && bins.ffmpegBin) ffmpegBin = bins.ffmpegBin;
  } catch {
    // fallback to PATH ffmpeg
  }

  console.log(`[STITCH] Combining 3 frames via hstack -> ${path.relative(ROOT, outPng)}...`);
  const stitchArgs = [
    "-y",
    "-v",
    "error",
    "-i",
    frameJobs[0].path,
    "-i",
    frameJobs[1].path,
    "-i",
    frameJobs[2].path,
    "-filter_complex",
    "[0:v]scale=540:-1[v0];[1:v]scale=540:-1[v1];[2:v]scale=540:-1[v2];[v0][v1][v2]hstack=inputs=3[out]",
    "-map",
    "[out]",
    outPng,
  ];
  const stRes = spawnSync(ffmpegBin, stitchArgs, { cwd: ROOT, stdio: "inherit" });
  if (stRes.status !== 0 || !fs.existsSync(outPng)) {
    throw new Error(`FFmpeg hstack failed (exit ${stRes.status}). Ensure full system FFmpeg is installed.`);
  }

  console.log(`[OK] Contact sheet saved: ${outPng} (frames: ${fStart}, ${fMid}, ${fEnd})`);
} finally {
  fs.rmSync(tmpDir, { recursive: true, force: true });
}
