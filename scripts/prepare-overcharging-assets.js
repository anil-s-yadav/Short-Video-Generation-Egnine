#!/usr/bin/env node
/**
 * Builds tightened broadcast VO (`voiceover-synced.mp3`), `voiceSegments.ts`,
 * and watermark-free fast-seek 1080x1920 proxy clips (`clips/*.mp4`)
 * for `overcharging-phone` (30fps Short).
 */
const fs = require("node:fs");
const path = require("node:path");
const { execFileSync, spawnSync } = require("node:child_process");

const ROOT = path.resolve(__dirname, "..");
const FFMPEG = path.join(ROOT, "node_modules", "@remotion", "compositor-win32-x64-msvc", "ffmpeg.exe");
const FFPROBE = path.join(ROOT, "node_modules", "@remotion", "compositor-win32-x64-msvc", "ffprobe.exe");

const ASSET_DIR = path.join(ROOT, "public", "overcharging-phone");
const CLIPS_DIR = path.join(ASSET_DIR, "clips");
const SCENES_DIR = path.join(ROOT, "src", "scenes", "overcharging-phone");
const RAW_VO = path.join(ASSET_DIR, "voiceover.mp3");
const OUT_VO = path.join(ASSET_DIR, "voiceover-synced.mp3");
const TMP_DIR = path.join(ROOT, ".remotion-tmp", "prepare-overcharging");

const FPS = 30;
const MAIN_RATE = 1.07;
const INTERRUPT_RATE = 1.0;
const LOOP_WORD_RATE = 0.96;
const SAFETY_TAIL_SEC = 0.1; // 3 frames @ 30fps

// Exact raw spoken boundaries verified against silencedetect (-40dB) + direct audio inspection
const SEGMENT_SPECS = [
  { label: "Beat1_Hook", start: 0.048, end: 4.384, rate: MAIN_RATE, pauseBefore: 0.0 },
  { label: "Beat2_Myth", start: 4.756, end: 7.044, rate: MAIN_RATE, pauseBefore: 0.085 },
  { label: "Beat2_Cutoff", start: 7.196, end: 10.672, rate: MAIN_RATE, pauseBefore: 0.08 },
  { label: "Beat3_ParRukiye", start: 11.084, end: 11.544, rate: MAIN_RATE, pauseBefore: 0.085 },
  { label: "Beat3_JabNahi", start: 11.852, end: 13.798, rate: MAIN_RATE, pauseBefore: 0.085 },
  { label: "Beat3_HealthKyun", start: 14.0, end: 17.064, rate: MAIN_RATE, pauseBefore: 0.08 },
  { label: "Beat4_MaxVoltage", start: 17.6, end: 23.67, rate: MAIN_RATE, pauseBefore: 0.085 },
  { label: "Beat5_BringTo99", start: 24.126, end: 27.06, rate: MAIN_RATE, pauseBefore: 0.085 },
  { label: "Beat5_PushTo100", start: 27.345, end: 29.682, rate: MAIN_RATE, pauseBefore: 0.08 },
  { label: "Beat6_MicroHeat", start: 29.988, end: 31.892, rate: MAIN_RATE, pauseBefore: 0.085 },
  { label: "Beat6_HalfLife", start: 32.09, end: 34.35, rate: MAIN_RATE, pauseBefore: 0.08 },
  { label: "Beat7A_TohKareinKya", start: 34.808, end: 35.48, rate: INTERRUPT_RATE, pauseBefore: 0.09 },
  { label: "Beat7B_Limit80On", start: 35.812, end: 38.478, rate: MAIN_RATE, pauseBefore: 0.09 },
  { label: "Beat7B_Never100", start: 38.806, end: 41.308, rate: MAIN_RATE, pauseBefore: 0.08 },
  { label: "Beat7B_KyunkiLoop", start: 41.66, end: 42.062, rate: LOOP_WORD_RATE, pauseBefore: 0.15 },
];

fs.rmSync(TMP_DIR, { recursive: true, force: true });
fs.mkdirSync(TMP_DIR, { recursive: true });
fs.mkdirSync(CLIPS_DIR, { recursive: true });
fs.mkdirSync(SCENES_DIR, { recursive: true });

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
  const af =
    Math.abs(spec.rate - 1.0) < 0.001
      ? `atrim=start=${spec.start}:end=${spec.end},asetpts=PTS-STARTPTS`
      : `atrim=start=${spec.start}:end=${spec.end},asetpts=PTS-STARTPTS,atempo=${spec.rate}`;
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

fs.writeFileSync(
  path.join(SCENES_DIR, "voiceSegments.ts"),
  `import { TightVoiceSegment } from "../../engine";\n\n` +
    `export const VOICE_FPS = ${FPS};\n` +
    `export const VOICE_SYNCED_DURATION_SEC = ${syncedDuration.toFixed(4)};\n` +
    `export const VOICE_TIGHT_TOTAL_FRAMES = ${totalFrames};\n\n` +
    `export const VOICE_SEGMENTS: (TightVoiceSegment & { label: string })[] = ${JSON.stringify(segments, null, 2)};\n`,
  "utf8"
);

const silVerify = spawnSync(FFMPEG, [
  "-i", OUT_VO, "-af", "silencedetect=noise=-38dB:d=0.06", "-f", "null", "-",
], { encoding: "utf8" });

console.log(`VO Synced: ${syncedDuration.toFixed(4)}s (${totalFrames} frames @ ${FPS}fps)`);
console.log(silVerify.stderr.match(/silence_.+/g)?.join("\n") || "No silences >= 0.06s");

// Re-encode watermark-free 1080x1920 fast-seek (-g 8 -bf 0 -an) proxy clips
// Note: clip4, clip5, and clip6 share identical crop/scale box (1008x1792 -> 1080x1920)
const clipJobs = [
  {
    src: "clip1-hook-100percent_0ec439b4_1080p.mp4",
    out: "clip1-hook.mp4",
    vf: "crop=972:1728:54:20,scale=1080:1920",
  },
  {
    src: "clip2-chip-cutoff_832d78e1_1080p.mp4",
    out: "clip2-chip.mp4",
    vf: "crop=936:1664:72:20,scale=1080:1920",
  },
  {
    src: "clip3-bedroom-confused_571eba85_1080p.mp4",
    out: "clip3-confused.mp4",
    vf: "crop=1008:1792:36:10,scale=1080:1920",
  },
  {
    src: "clip4-battery-stress_f1961af9_1080p.mp4",
    out: "clip4-stress.mp4",
    vf: "crop=1008:1792:36:0,scale=1080:1920",
  },
  {
    src: "clip5-micro-cycle_a5bb90d2_1080p.mp4",
    out: "clip5-cycle.mp4",
    vf: "crop=1008:1792:36:0,scale=1080:1920",
  },
  {
    src: "clip6-heat-degrade_73e81172_1080p.mp4",
    out: "clip6-degrade.mp4",
    vf: "crop=1008:1792:36:0,scale=1080:1920",
  },
  {
    src: "clip7-80limit-toggle_fa4f0ec8_1080p.mp4",
    out: "clip7-toggle.mp4",
    outSeek: "2.00",
    vf: "crop=972:1728:54:20,scale=1080:1920",
  },
];

for (const job of clipJobs) {
  const srcPath = path.join(ASSET_DIR, job.src);
  const outPath = path.join(CLIPS_DIR, job.out);
  const ffArgs = ["-y", "-loglevel", "error", "-i", srcPath];
  if (job.outSeek) ffArgs.push("-ss", job.outSeek);
  ffArgs.push(
    "-an",
    "-vf",
    job.vf,
    "-c:v",
    "libx264",
    "-preset",
    "fast",
    "-crf",
    "16",
    "-g",
    "8",
    "-bf",
    "0",
    "-pix_fmt",
    "yuv420p",
    "-movflags",
    "+faststart",
    outPath
  );
  execFileSync(FFMPEG, ffArgs);
  console.log(`Built clean proxy clip: clips/${job.out}`);
}

fs.rmSync(TMP_DIR, { recursive: true, force: true });
