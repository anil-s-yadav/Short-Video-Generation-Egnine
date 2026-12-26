#!/usr/bin/env node
/**
 * Single-Scene Playable MP4 Preview & 3-Frame Contact Sheet Renderer.
 *
 * Usage:
 *   node scripts/render_scene_preview.mjs <video-name> <sceneId>
 *
 * Outputs:
 *   - out/previews/<video-name>/<sceneId>.mp4            (playable 1080x1920 30fps preview w/ synced audio)
 *   - .render-cache/<video-name>/previews/<sceneId>_sheet.png  (3-panel hstack QA contact sheet)
 */

import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");

const [, , videoName, sceneId] = process.argv;
if (!videoName || !sceneId) {
  console.error("Usage: node scripts/render_scene_preview.mjs <video-name> <sceneId>");
  process.exit(1);
}

const epPublicDir = path.join(ROOT, "public", videoName);
const statusPath = path.join(epPublicDir, "scene_status.json");
if (!fs.existsSync(statusPath)) {
  console.error(`[ERROR] Missing ${path.relative(ROOT, statusPath)}`);
  process.exit(1);
}

const statusData = JSON.parse(fs.readFileSync(statusPath, "utf8"));
const scene = (statusData.scenes || []).find((s) => s.id === sceneId);
if (!scene) {
  console.error(`[ERROR] Scene "${sceneId}" not found in ${path.relative(ROOT, statusPath)}`);
  process.exit(1);
}

const startFrame = Number(scene.startFrame);
const endFrame = Number(scene.endFrame);
if (!Number.isFinite(startFrame) || !Number.isFinite(endFrame) || endFrame <= startFrame) {
  console.error(`[ERROR] Invalid frame range for "${sceneId}": startFrame=${scene.startFrame}, endFrame=${scene.endFrame}`);
  process.exit(1);
}

// Optional timeline metadata for synced SFX cues, BGM act, and spoken text
let fps = 30;
let shotMeta = null;
const timelinePath = path.join(epPublicDir, "timeline.json");
if (fs.existsSync(timelinePath)) {
  const tl = JSON.parse(fs.readFileSync(timelinePath, "utf8"));
  if (Number(tl.fps) > 0) fps = Number(tl.fps);
  const shots = Array.isArray(tl.shots) ? tl.shots : [];
  shotMeta =
    shots.find((sh) => sh.sceneId === sceneId || sh.id === sceneId) ||
    shots.find((sh) => {
      const shStart = Math.round(Number(sh.startSec ?? 0) * fps);
      const shEnd = Math.round(Number(sh.endSec ?? 0) * fps);
      return shStart <= startFrame && shEnd >= endFrame;
    }) ||
    null;
}

const durationFrames = Math.max(1, endFrame - startFrame);
const startSec = startFrame / fps;
const endSec = endFrame / fps;

// Resolve voiceover path (prefers voice_tight.wav per Law 8)
let voiceFile = `${videoName}/voice_tight.wav`;
if (!fs.existsSync(path.join(ROOT, "public", voiceFile))) {
  const fallbackVoice = `${videoName}/voice.wav`;
  if (fs.existsSync(path.join(ROOT, "public", fallbackVoice))) {
    console.warn(`[WARN] voice_tight.wav missing; falling back to ${fallbackVoice}`);
    voiceFile = fallbackVoice;
  } else {
    console.error(`[ERROR] Missing voiceover: public/${voiceFile} (or public/${fallbackVoice})`);
    process.exit(1);
  }
}

// Resolve BGM act MP3 if available (public/assets/bgm/ first, legacy public/bgm/ fallback)
const BGM_CANDIDATES = {
  1: ["assets/bgm/curiosity.mp3", "bgm/investigative-pulse.mp3"],
  2: ["assets/bgm/tension.mp3", "bgm/suspense-mystery.mp3"],
  3: ["assets/bgm/relief.mp3", "bgm/Reroqui - Suing.mp3"],
};
const bgmAct = shotMeta?.bgmAct ? Number(shotMeta.bgmAct) : undefined;
let bgmFile;
if (bgmAct && BGM_CANDIDATES[bgmAct]) {
  for (const cand of BGM_CANDIDATES[bgmAct]) {
    if (fs.existsSync(path.join(ROOT, "public", cand))) {
      bgmFile = cand;
      break;
    }
  }
}

// Resolve SFX cues overlapping [startSec, endSec) cleanly across assets/sfx & legacy sfx
const rawSfx = Array.isArray(shotMeta?.sfxCues) ? shotMeta.sfxCues : [];
const sfxCues = [];
for (const cue of rawSfx) {
  if (!cue || !cue.file) continue;
  const atSec = Number(cue.atSec ?? 0);
  if (atSec < startSec - 0.5 || atSec >= endSec) continue;
  const name = String(cue.file);
  const candidates = name.includes("/")
    ? [name]
    : [`assets/sfx/${name}`, `sfx/${name}`];
  const resolved = candidates.find((c) => fs.existsSync(path.join(ROOT, "public", c)));
  if (resolved) {
    sfxCues.push({
      atSec,
      file: resolved,
      volume: cue.volume !== undefined ? Number(cue.volume) : 0.18,
    });
  } else {
    console.warn(`[WARN] SFX file not found for "${name}" (checked ${candidates.join(", ")})`);
  }
}

const outMp4 = path.join(ROOT, "out", "previews", videoName, `${sceneId}.mp4`);
const sheetDir = path.join(ROOT, ".render-cache", videoName, "previews");
const outSheet = path.join(sheetDir, `${sceneId}_sheet.png`);
const tmpPropsPath = path.join(sheetDir, `_props_${sceneId}.json`);

fs.mkdirSync(path.dirname(outMp4), { recursive: true });
fs.mkdirSync(sheetDir, { recursive: true });

const inputProps = {
  videoName,
  sceneId,
  fps,
  sceneLabel: scene.label || sceneId,
  startFrame,
  endFrame,
  spokenText: shotMeta?.spokenText,
  voiceFile,
  ...(bgmAct ? { bgmAct } : {}),
  ...(bgmFile ? { bgmFile } : {}),
  ...(shotMeta?.bgmOffsetSec !== undefined ? { bgmOffsetSec: Number(shotMeta.bgmOffsetSec) } : {}),
  ...(shotMeta?.bgmVolume !== undefined ? { bgmVolume: Number(shotMeta.bgmVolume) } : {}),
  sfxCues,
};

fs.writeFileSync(tmpPropsPath, JSON.stringify(inputProps, null, 2), "utf8");

const localRemotionCli = path.join(ROOT, "node_modules", "@remotion", "cli", "remotion-cli.js");
const useLocalCli = fs.existsSync(localRemotionCli);
const npxBin = process.platform === "win32" ? "npx.cmd" : "npx";

try {
  console.log(
    `[SCENE PREVIEW] ${videoName} / ${sceneId} (f${startFrame}..${endFrame}, ${durationFrames}f = ${(durationFrames / fps).toFixed(2)}s)`
  );
  const renderArgs = [
    "render",
    "src/index.ts",
    "ScenePreview",
    outMp4,
    `--props=${tmpPropsPath}`,
    "--codec=h264",
    "--crf=20",
    "--x264-preset=veryfast",
    "--pixel-format=yuv420p",
    "--overwrite",
  ];
  const res = useLocalCli
    ? spawnSync(process.execPath, [localRemotionCli, ...renderArgs], {
        cwd: ROOT,
        stdio: "inherit",
      })
    : spawnSync(npxBin, ["remotion", ...renderArgs], {
        cwd: ROOT,
        stdio: "inherit",
      });
  if (res.status !== 0 || !fs.existsSync(outMp4)) {
    throw new Error(`ScenePreview render failed (exit ${res.status})`);
  }

  // Extract 3 local frames (start+3, mid, end-3) directly from rendered MP4 & hstack
  let ffmpegBin = "ffmpeg";
  try {
    const { findSystemFfmpegBinaries } = require(path.join(ROOT, "scripts", "lib", "media-tools.js"));
    const bins = findSystemFfmpegBinaries(ROOT);
    if (bins && bins.ffmpegBin) ffmpegBin = bins.ffmpegBin;
  } catch {
    // fallback to PATH ffmpeg
  }

  const maxLocal = Math.max(0, durationFrames - 1);
  const fStart = maxLocal >= 6 ? 3 : 0;
  const fMid = Math.round(maxLocal / 2);
  const fEnd = maxLocal >= 6 ? maxLocal - 3 : maxLocal;
  const tStart = (fStart / fps).toFixed(3);
  const tMid = (fMid / fps).toFixed(3);
  const tEnd = (fEnd / fps).toFixed(3);

  console.log(`[CONTACT SHEET] Extracting frames (${fStart}, ${fMid}, ${fEnd}) -> ${path.relative(ROOT, outSheet)}...`);
  const stRes = spawnSync(
    ffmpegBin,
    [
      "-y",
      "-v",
      "error",
      "-ss",
      tStart,
      "-i",
      outMp4,
      "-ss",
      tMid,
      "-i",
      outMp4,
      "-ss",
      tEnd,
      "-i",
      outMp4,
      "-filter_complex",
      "[0:v]trim=end_frame=1,scale=540:-1[v0];[1:v]trim=end_frame=1,scale=540:-1[v1];[2:v]trim=end_frame=1,scale=540:-1[v2];[v0][v1][v2]hstack=inputs=3[out]",
      "-map",
      "[out]",
      "-frames:v",
      "1",
      outSheet,
    ],
    { cwd: ROOT, stdio: "inherit" }
  );
  if (stRes.status !== 0 || !fs.existsSync(outSheet)) {
    throw new Error(`FFmpeg contact sheet stitch failed (exit ${stRes.status})`);
  }

  console.log(`\n[OK] Playable Preview : ${outMp4}`);
  console.log(`[OK] Contact Sheet    : ${outSheet}`);
} finally {
  fs.rmSync(tmpPropsPath, { force: true });
}
