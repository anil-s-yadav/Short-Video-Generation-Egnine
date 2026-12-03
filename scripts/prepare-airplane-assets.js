#!/usr/bin/env node
/**
 * Builds sample-accurate tightened VO (`voiceover-synced.mp3`), `voiceSegments.ts`,
 * watermark-free 1080x1920 fast-seek proxy clips (`clips/*.mp4`), and `scene4-3layers.png`
 * for `airplane-hole-myth` (30fps Short).
 */
const fs = require("node:fs");
const path = require("node:path");
const { execFileSync, spawnSync } = require("node:child_process");

const ROOT = path.resolve(__dirname, "..");
const FFMPEG = path.join(ROOT, "node_modules", "@remotion", "compositor-win32-x64-msvc", "ffmpeg.exe");
const FFPROBE = path.join(ROOT, "node_modules", "@remotion", "compositor-win32-x64-msvc", "ffprobe.exe");

const ASSET_DIR = path.join(ROOT, "public", "airplane-hole-myth");
const CLIPS_DIR = path.join(ASSET_DIR, "clips");
const SCENES_DIR = path.join(ROOT, "src", "scenes", "airplane-hole-myth");
const RAW_VO = path.join(ASSET_DIR, "voiceover.mp3");
const OUT_VO = path.join(ASSET_DIR, "voiceover-synced.mp3");
const TMP_DIR = path.join(ROOT, ".remotion-tmp", "prepare-airplane");

const FPS = 30;
const MAIN_RATE = 1.03;
const LOOP_WORD_RATE = 0.96;
const SAFETY_TAIL_SEC = 0.1; // Exact 3 frames @ 30fps

// Exact raw spoken slices verified directly against silencedetect + listening
const SEGMENT_SPECS = [
  { label: "Beat1_Hook", start: 0.055, end: 3.35, rate: MAIN_RATE, pauseBefore: 0.0 },
  { label: "Beat2_35kFt", start: 3.588, end: 6.845, rate: MAIN_RATE, pauseBefore: 0.08 },
  { label: "Beat3_MythLeak", start: 7.028, end: 10.245, rate: MAIN_RATE, pauseBefore: 0.08 },
  { label: "Beat4A_ParRukiye", start: 10.435, end: 10.988, rate: MAIN_RATE, pauseBefore: 0.08 },
  { label: "Beat4A_AgarAisa", start: 11.295, end: 12.415, rate: MAIN_RATE, pauseBefore: 0.085 },
  { label: "Beat4A_Mushkil", start: 12.635, end: 14.488, rate: MAIN_RATE, pauseBefore: 0.08 },
  { label: "Beat4B_AakhirKyon", start: 14.692, end: 16.455, rate: MAIN_RATE, pauseBefore: 0.08 },
  { label: "Beat5_TeenPartein", start: 16.96, end: 19.15, rate: MAIN_RATE, pauseBefore: 0.09 },
  { label: "Beat5_BleedHole", start: 19.455, end: 21.258, rate: MAIN_RATE, pauseBefore: 0.08 },
  { label: "Beat5_BeechWali", start: 21.43, end: 23.302, rate: MAIN_RATE, pauseBefore: 0.08 },
  { label: "Beat6_PressureFlow", start: 23.745, end: 28.948, rate: MAIN_RATE, pauseBefore: 0.09 },
  { label: "Beat7_CrackSave", start: 29.185, end: 34.338, rate: MAIN_RATE, pauseBefore: 0.08 },
  { label: "Beat8_NoDefect", start: 34.735, end: 36.13, rate: MAIN_RATE, pauseBefore: 0.08 },
  { label: "Beat8_SafetySystem", start: 36.332, end: 38.282, rate: MAIN_RATE, pauseBefore: 0.08 },
  { label: "Beat8_KyunkiLoop", start: 38.622, end: 39.015, rate: LOOP_WORD_RATE, pauseBefore: 0.15 },
];

fs.rmSync(TMP_DIR, { recursive: true, force: true });
fs.mkdirSync(TMP_DIR, { recursive: true });
fs.mkdirSync(CLIPS_DIR, { recursive: true });
fs.mkdirSync(SCENES_DIR, { recursive: true });

// 1. Build click-free sample-accurate voiceover-synced.mp3
const applyPcmEdgeFade = (wavPath, fadeMs = 5) => {
  const buf = fs.readFileSync(wavPath);
  const dataIdx = buf.indexOf("data");
  if (dataIdx < 0) return;
  const pcmOffset = dataIdx + 8;
  const totalSamples = Math.floor((buf.length - pcmOffset) / 2);
  const fadeSamples = Math.min(Math.floor((44100 * fadeMs) / 1000), Math.floor(totalSamples / 3));
  for (let i = 0; i < fadeSamples; i++) {
    const g = i / Math.max(1, fadeSamples);
    buf.writeInt16LE(Math.round(buf.readInt16LE(pcmOffset + i * 2) * g), pcmOffset + i * 2);
    const endPos = pcmOffset + (totalSamples - 1 - i) * 2;
    buf.writeInt16LE(Math.round(buf.readInt16LE(endPos) * g), endPos);
  }
  fs.writeFileSync(wavPath, buf);
};

let tCursor = 0;
const segments = [];
const concatEntries = [];

for (let idx = 0; idx < SEGMENT_SPECS.length; idx++) {
  const spec = SEGMENT_SPECS[idx];
  if (spec.pauseBefore > 0) {
    const gapWav = path.join(TMP_DIR, `gap_${idx}.wav`);
    execFileSync(FFMPEG, [
      "-y", "-loglevel", "error", "-f", "lavfi", "-i", "anullsrc=r=44100:cl=mono",
      "-t", spec.pauseBefore.toFixed(4), "-acodec", "pcm_s16le", gapWav,
    ]);
    concatEntries.push(`file '${gapWav.replace(/\\/g, "/")}'`);
    tCursor += spec.pauseBefore;
  }

  const segWav = path.join(TMP_DIR, `seg_${idx}.wav`);
  const af = `atrim=start=${spec.start}:end=${spec.end},asetpts=PTS-STARTPTS,atempo=${spec.rate}`;
  execFileSync(FFMPEG, [
    "-y", "-loglevel", "error", "-i", RAW_VO,
    "-af", af, "-ac", "1", "-ar", "44100", "-acodec", "pcm_s16le", segWav,
  ]);
  applyPcmEdgeFade(segWav, 5);
  concatEntries.push(`file '${segWav.replace(/\\/g, "/")}'`);

  const actualWavDur = parseFloat(
    execFileSync(FFPROBE, [
      "-v", "error", "-show_entries", "format=duration",
      "-of", "default=noprint_wrappers=1:nokey=1", segWav,
    ], { encoding: "utf8" }).trim()
  );

  segments.push({
    index: idx,
    label: spec.label,
    rawStartSec: spec.start,
    rawEndSec: spec.end,
    timelineStartSec: Number(tCursor.toFixed(4)),
    timelineEndSec: Number((tCursor + actualWavDur).toFixed(4)),
    playbackRate: spec.rate,
    pauseBeforeSec: spec.pauseBefore,
  });
  tCursor += actualWavDur;
}

const padWav = path.join(TMP_DIR, "pad_tail.wav");
execFileSync(FFMPEG, [
  "-y", "-loglevel", "error", "-f", "lavfi", "-i", "anullsrc=r=44100:cl=mono",
  "-t", SAFETY_TAIL_SEC.toFixed(4), "-acodec", "pcm_s16le", padWav,
]);
concatEntries.push(`file '${padWav.replace(/\\/g, "/")}'`);

const concatTxt = path.join(TMP_DIR, "vo-concat.txt");
fs.writeFileSync(concatTxt, concatEntries.join("\n"), "utf8");

// Concatenate & broadcast-normalize gently so VO peaks cleanly near -1.0 dBTP without clipping
const rawJoinedWav = path.join(TMP_DIR, "vo-joined.wav");
execFileSync(FFMPEG, [
  "-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", concatTxt,
  "-acodec", "pcm_s16le", rawJoinedWav,
]);
execFileSync(FFMPEG, [
  "-y", "-loglevel", "error", "-i", rawJoinedWav,
  "-af", "loudnorm=I=-14:TP=-1.0:LRA=6",
  "-c:a", "libmp3lame", "-b:a", "192k", OUT_VO,
]);

const syncedDuration = parseFloat(
  execFileSync(FFPROBE, [
    "-v", "error", "-show_entries", "format=duration",
    "-of", "default=noprint_wrappers=1:nokey=1", OUT_VO,
  ], { encoding: "utf8" }).trim()
);
const totalFrames = Math.ceil(syncedDuration * FPS);

// Write Remotion timing segments
fs.writeFileSync(
  path.join(SCENES_DIR, "voiceSegments.ts"),
  `import { TightVoiceSegment } from "../../engine";\n\n` +
    `export const VOICE_FPS = ${FPS};\n` +
    `export const VOICE_SYNCED_DURATION_SEC = ${syncedDuration.toFixed(4)};\n` +
    `export const VOICE_TIGHT_TOTAL_FRAMES = ${totalFrames};\n\n` +
    `export const VOICE_SEGMENTS: (TightVoiceSegment & { label: string })[] = ${JSON.stringify(segments, null, 2)};\n`,
  "utf8"
);

// Verify no internal silences > 0.11s (except intentional 0.15s loop micro-beat!)
const silVerify = spawnSync(FFMPEG, [
  "-i", OUT_VO, "-af", "silencedetect=noise=-38dB:d=0.06", "-f", "null", "-",
], { encoding: "utf8" });

console.log(`VO Synced: ${syncedDuration.toFixed(4)}s (${totalFrames} frames @ ${FPS}fps)`);
console.log(silVerify.stderr.match(/silence_.+/g)?.join("\n") || "No silences >= 0.06s");

// 2. Re-encode watermark-free 1080x1920 fast-seek (-g 8 -bf 0 -an) proxy clips
const clipJobs = [
  {
    src: "clip1-hook-hole_7ae1fd1b_1080p.mp4",
    out: "clip1-hook.mp4",
    vf: "crop=940:1671:70:25,scale=1080:1920",
  },
  {
    src: "clip2-plane-35k_de69ceaa_1080p.mp4",
    out: "clip2-plane.mp4",
    vf: "crop=940:1671:70:45,scale=1080:1920",
  },
  {
    src: "clip2b-air-leak-myth_e1c37060_1080p.mp4",
    out: "clip2b-leak.mp4",
    vf: "crop=940:1671:70:45,scale=1080:1920",
  },
  {
    src: "Man_gasping_for_air_on_967ed9c1_1080p.mp4",
    out: "clip3-masks.mp4",
    vf: "crop=900:1600:90:0,scale=1080:1920",
  },
  {
    src: "clip4-pressure-flow_a5d7a5a7_1080p.mp4",
    out: "clip4-pressure.mp4",
    vf: "crop=936:1664:72:20,scale=1080:1920",
  },
  {
    src: "Shield_aura_pulsing_on_airplane_3787f9b5_1080p.mp4",
    out: "clip6-safe-loop.mp4",
    vf: "crop=940:1671:70:45,scale=1080:1920",
  },
];

for (const job of clipJobs) {
  const srcPath = path.join(ASSET_DIR, job.src);
  const outPath = path.join(CLIPS_DIR, job.out);
  execFileSync(FFMPEG, [
    "-y", "-loglevel", "error", "-i", srcPath,
    "-an", "-vf", job.vf,
    "-c:v", "libx264", "-preset", "fast", "-crf", "16",
    "-g", "8", "-bf", "0", "-pix_fmt", "yuv420p", "-movflags", "+faststart",
    outPath,
  ]);
  console.log(`Built clean proxy clip: clips/${job.out}`);
}

// 3. Extract clean pixel-locked Frame 0 of clip4 -> clips/scene4-3layers.png
execFileSync(FFMPEG, [
  "-y", "-loglevel", "error", "-i", path.join(ASSET_DIR, "clip4-pressure-flow_a5d7a5a7_1080p.mp4"),
  "-frames:v", "1", "-vf", "crop=936:1664:72:20,scale=1080:1920",
  "-update", "1", path.join(CLIPS_DIR, "scene4-3layers.png"),
]);
console.log("Extracted clean cutaway: clips/scene4-3layers.png");

// 4. Build clip5-crack-loop.mp4:
// Intact window (0..1.18s subtle breath) -> shatter crack explosion at 1.20s ("चटक भी जाए")
// -> glowing emerald shield pulse ping-pong through 5.5s (NO "9-16 Brocking", NO black arrows!)
const c5FramesDir = path.join(TMP_DIR, "c5_png");
fs.mkdirSync(c5FramesDir, { recursive: true });
execFileSync(FFMPEG, [
  "-y", "-loglevel", "error", "-i", path.join(ASSET_DIR, "clip5-crack-save_8979435d_1080p.mp4"),
  "-frames:v", "76", "-vf", "crop=940:1671:70:45,scale=1080:1920",
  path.join(c5FramesDir, "src_%03d.png"),
]);

const seqList = [];
// Wait 28 frames (~1.16s @ 24fps) before crack flash using subtle breathing ping-pong on intact frames 9..15
const preLoop = [9, 10, 11, 12, 13, 14, 15, 14, 13, 12, 11, 10, 9, 10, 11, 12, 13, 14, 15, 14, 13, 12, 11, 10, 9, 11, 13, 15];
for (const f of preLoop) seqList.push(f);
// Crack flash -> shatter explosion -> full green shield build (frames 16..75 = 60 frames = 2.50s)
for (let f = 16; f <= 75; f++) seqList.push(f);
// Smooth green shield pulse back & forth on frames 74..48..75 (54 frames = 2.25s) -> total 142 frames (5.92s)
for (let f = 74; f >= 48; f--) seqList.push(f);
for (let f = 49; f <= 75; f++) seqList.push(f);

const c5SeqDir = path.join(TMP_DIR, "c5_seq");
fs.mkdirSync(c5SeqDir, { recursive: true });
seqList.forEach((srcNum, idx) => {
  const srcFile = path.join(c5FramesDir, `src_${String(srcNum).padStart(3, "0")}.png`);
  const dstFile = path.join(c5SeqDir, `f_${String(idx + 1).padStart(3, "0")}.png`);
  fs.copyFileSync(srcFile, dstFile);
});

execFileSync(FFMPEG, [
  "-y", "-loglevel", "error", "-framerate", "24",
  "-i", path.join(c5SeqDir, "f_%03d.png"),
  "-c:v", "libx264", "-preset", "fast", "-crf", "16",
  "-g", "8", "-bf", "0", "-pix_fmt", "yuv420p", "-movflags", "+faststart",
  path.join(CLIPS_DIR, "clip5-crack-loop.mp4"),
]);
console.log(`Built seamless Beat 7 clip: clips/clip5-crack-loop.mp4 (${seqList.length} frames @ 24fps = ${(seqList.length / 24).toFixed(2)}s, crack @ ${(preLoop.length / 24).toFixed(2)}s)`);

fs.rmSync(TMP_DIR, { recursive: true, force: true });
