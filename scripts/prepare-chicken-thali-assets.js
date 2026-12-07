#!/usr/bin/env node
/**
 * Builds tightened broadcast VO (`voiceover-synced.mp3`), `voiceSegments.ts`,
 * and watermark-free fast-seek 1080x1920 proxy clips (`clips/*.mp4`)
 * for `180rs-chicken-thali` (60fps Short), while backing up raw originals to `raw-assets/`.
 */
const fs = require("node:fs");
const path = require("node:path");
const { execFileSync, spawnSync } = require("node:child_process");

const ROOT = path.resolve(__dirname, "..");
const FFMPEG = path.join(ROOT, "node_modules", "@remotion", "compositor-win32-x64-msvc", "ffmpeg.exe");
const FFPROBE = path.join(ROOT, "node_modules", "@remotion", "compositor-win32-x64-msvc", "ffprobe.exe");

const SLUG = "180rs-chicken-thali";
const ASSET_DIR = path.join(ROOT, "public", SLUG);
const CLIPS_DIR = path.join(ASSET_DIR, "clips");
const RAW_DIR = path.join(ROOT, "raw-assets", SLUG);
const RAW_CLIPS_DIR = path.join(RAW_DIR, "clips");
const SCENES_DIR = path.join(ROOT, "src", "scenes", SLUG);
const TMP_DIR = path.join(ROOT, ".remotion-tmp", "prepare-chicken-thali");

const FPS = 60;
const MAIN_RATE = 1.07;
const LOOP_WORD_RATE = 0.96;
const SAFETY_TAIL_SEC = 0.1; // 6 frames @ 60fps

// Archive untouched originals to git-ignored raw-assets/ once before overwriting/cleaning public/
fs.mkdirSync(RAW_CLIPS_DIR, { recursive: true });
const pubRawVo = path.join(ASSET_DIR, "voiceover.wav");
const backupRawVo = path.join(RAW_DIR, "voiceover.wav");
if (fs.existsSync(pubRawVo) && !fs.existsSync(backupRawVo)) {
  fs.copyFileSync(pubRawVo, backupRawVo);
  console.log("Backed up raw voiceover.wav -> raw-assets/");
}
const RAW_VO = fs.existsSync(backupRawVo) ? backupRawVo : pubRawVo;

const CLIP_FILES = [
  "01_hook_owner_thali.mp4",
  "02_kitchen_3_secrets.mp4",
  "03_secret1_fixed_chicken.mp4",
  "04_secret1_rassa_15rs.mp4",
  "05_secret2_bhakri_eating.mp4",
  "06_secret2_katori_xray.mp4",
  "07_secret3_solkadhi_chaas.mp4",
  "08_outro_owner_profit.mp4",
];

for (const name of CLIP_FILES) {
  const pubClip = path.join(CLIPS_DIR, name);
  const rawClip = path.join(RAW_CLIPS_DIR, name);
  if (fs.existsSync(pubClip) && !fs.existsSync(rawClip)) {
    fs.copyFileSync(pubClip, rawClip);
    console.log(`Backed up raw ${name} -> raw-assets/clips/`);
  }
}

// Verified exact speech segments against silencedetect + 20ms PCM envelope
// Removes every breath/silence gap > 0.10s and builds crisp 0.075-0.090s transitions
const SEGMENT_SPECS = [
  { label: "Beat1_Hook_Prices", start: 0.015, end: 3.435, rate: MAIN_RATE, pauseBefore: 0.0 },
  { label: "Beat1_Hook_Question", start: 3.735, end: 5.515, rate: MAIN_RATE, pauseBefore: 0.085 },
  { label: "Beat2_NoMilawatGhata", start: 5.795, end: 8.685, rate: MAIN_RATE, pauseBefore: 0.085 },
  { label: "Beat2_ThreeSecrets", start: 8.828, end: 10.975, rate: MAIN_RATE, pauseBefore: 0.075 },
  { label: "Beat3_Pehla", start: 11.452, end: 11.735, rate: MAIN_RATE, pauseBefore: 0.09 },
  { label: "Beat3_FixedPieces", start: 12.125, end: 13.695, rate: MAIN_RATE, pauseBefore: 0.085 },
  { label: "Beat3_UnlimitedRassa", start: 13.958, end: 15.775, rate: MAIN_RATE, pauseBefore: 0.085 },
  { label: "Beat4_Aur", start: 16.025, end: 16.155, rate: MAIN_RATE, pauseBefore: 0.08 },
  { label: "Beat4_Rassa15Rs", start: 16.305, end: 18.662, rate: MAIN_RATE, pauseBefore: 0.07 },
  { label: "Beat5_Doosra", start: 19.072, end: 19.46, rate: MAIN_RATE, pauseBefore: 0.09 },
  { label: "Beat5_BhakriFull", start: 19.82, end: 22.115, rate: MAIN_RATE, pauseBefore: 0.085 },
  { label: "Beat6_Katori25Pct", start: 22.405, end: 26.535, rate: MAIN_RATE, pauseBefore: 0.085 },
  { label: "Beat7_Teesra", start: 27.078, end: 27.44, rate: MAIN_RATE, pauseBefore: 0.09 },
  { label: "Beat7_TeekheRasse", start: 27.782, end: 28.755, rate: MAIN_RATE, pauseBefore: 0.085 },
  { label: "Beat7_25RsGlass", start: 28.858, end: 31.115, rate: MAIN_RATE, pauseBefore: 0.075 },
  { label: "Beat7_6RsCost", start: 31.38, end: 32.968, rate: MAIN_RATE, pauseBefore: 0.08 },
  { label: "Beat7_19RsProfit", start: 33.175, end: 35.125, rate: MAIN_RATE, pauseBefore: 0.085 },
  { label: "Beat8_80RsTotal", start: 35.52, end: 38.32, rate: MAIN_RATE, pauseBefore: 0.09 },
  { label: "Beat8_VarnaLoop", start: 38.592, end: 39.32, rate: LOOP_WORD_RATE, pauseBefore: 0.155 },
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

const OUT_VO = path.join(ASSET_DIR, "voiceover-synced.mp3");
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

// Remove unreferenced raw voiceover.wav from public/ now that it lives safely in raw-assets/
if (fs.existsSync(pubRawVo) && fs.existsSync(backupRawVo) && fs.existsSync(OUT_VO)) {
  fs.unlinkSync(pubRawVo);
  console.log("Cleaned public/180rs-chicken-thali/voiceover.wav (archived in raw-assets/)");
}

// Re-encode watermark-free fast-seek 1080x1920 (-g 8 -bf 0 -an) proxy clips
const clipJobs = [
  { name: "01_hook_owner_thali.mp4", vf: "crop=1026:1824:27:76,scale=1080:1920" },
  { name: "02_kitchen_3_secrets.mp4", vf: "crop=1008:1792:36:40,scale=1080:1920" },
  { name: "03_secret1_fixed_chicken.mp4", vf: "crop=1008:1792:36:40,scale=1080:1920" },
  { name: "04_secret1_rassa_15rs.mp4", vf: "crop=972:1728:18:44,scale=1080:1920" },
  { name: "05_secret2_bhakri_eating.mp4", vf: "crop=1008:1792:36:40,scale=1080:1920" },
  { name: "06_secret2_katori_xray.mp4", vf: "crop=1008:1792:36:40,scale=1080:1920" },
  { name: "07_secret3_solkadhi_chaas.mp4", vf: "crop=1008:1792:36:40,scale=1080:1920" },
  { name: "08_outro_owner_profit.mp4", vf: "crop=1008:1792:36:40,scale=1080:1920" },
];

for (const job of clipJobs) {
  const srcPath = path.join(RAW_CLIPS_DIR, job.name);
  const outPath = path.join(CLIPS_DIR, job.name);
  execFileSync(FFMPEG, [
    "-y", "-loglevel", "error", "-i", srcPath,
    "-an",
    "-vf", job.vf,
    "-c:v", "libx264",
    "-preset", "fast",
    "-crf", "16",
    "-g", "8",
    "-bf", "0",
    "-pix_fmt", "yuv420p",
    "-movflags", "+faststart",
    outPath,
  ]);
  console.log(`Built clean proxy clip: clips/${job.name}`);
}

fs.rmSync(TMP_DIR, { recursive: true, force: true });
