#!/usr/bin/env node
/**
 * Engine Voiceover Dead-Air & Pause Trimmer (`<= 0.10s` Cap)
 *
 * Scans any voiceover MP3/WAV with Remotion's bundled FFmpeg `silencedetect`,
 * trims every internal silence gap longer than `0.10s` (e.g. before "पर रुकिए", "ताकि", "लेकिन")
 * down to a crisp `0.08s` breath, applies 5ms zero-click PCM edge fades,
 * builds:
 *   1. `public/<slug>/voiceover-synced.mp3` (tightened single-track VO)
 *   2. `src/scenes/<slug>/voiceSegments.ts` (`TightVoiceSegment[]` for Remotion `<AudioEngine voiceSegments={...} />` + raw->tight timestamp mapper)
 *
 * Usage:
 *   npm run tighten:vo fake-paneer
 *   npm run tighten:vo fake-paneer -- --rate=1.2 --max-pause=0.10 --target-pause=0.08
 *   npm run tighten:vo public/electric-wire/voiceover.mp3 -- --dry-run
 */

const fs = require("node:fs");
const path = require("node:path");
const { execFileSync, spawnSync } = require("node:child_process");

const ROOT = path.resolve(__dirname, "..");
const FFMPEG = path.join(ROOT, "node_modules", "@remotion", "compositor-win32-x64-msvc", "ffmpeg.exe");
const FFPROBE = path.join(ROOT, "node_modules", "@remotion", "compositor-win32-x64-msvc", "ffprobe.exe");
const ffmpegBin = fs.existsSync(FFMPEG) ? FFMPEG : "ffmpeg";
const ffprobeBin = fs.existsSync(FFPROBE) ? FFPROBE : "ffprobe";

const args = process.argv.slice(2);
const targetArg = args.find((a) => !a.startsWith("--"));
if (!targetArg) {
  console.error(
    "Usage: npm run tighten:vo <slug-or-audio-path> [--rate=1.2] [--max-pause=0.10] [--target-pause=0.08] [--noise=-34] [--dry-run]"
  );
  process.exit(1);
}

const getNum = (prefix, fallback) => {
  const found = args.find((a) => a.startsWith(prefix));
  if (!found) return fallback;
  const val = Number(found.slice(prefix.length));
  return Number.isNaN(val) ? fallback : val;
};

const maxPauseSec = getNum("--max-pause=", 0.1);
const targetPauseSec = Math.min(maxPauseSec, Math.max(0.02, getNum("--target-pause=", 0.08)));
const noiseDb = getNum("--noise=", -34);
const rate = Math.min(1.35, Math.max(0.8, getNum("--rate=", 1.2)));
const fps = getNum("--fps=", 60);
const safetyPadSec = getNum("--pad=", 0.09);
const dryRun = args.includes("--dry-run");
const noMp3 = args.includes("--no-mp3");

const isSlug = !targetArg.includes("/") && !targetArg.includes("\\") && !/\.(mp3|wav|m4a)$/i.test(targetArg);
const slug = isSlug ? targetArg : path.basename(path.dirname(path.resolve(ROOT, targetArg)));
const absAudio = isSlug
  ? path.join(ROOT, "public", slug, "voiceover.mp3")
  : path.isAbsolute(targetArg)
  ? targetArg
  : path.join(ROOT, targetArg);

if (!fs.existsSync(absAudio)) {
  console.error(`Voiceover file not found: ${absAudio}`);
  process.exit(1);
}

// 1. Measure raw duration
const totalDurationSec = parseFloat(
  execFileSync(
    ffprobeBin,
    ["-v", "error", "-show_entries", "format=duration", "-of", "default=noprint_wrappers=1:nokey=1", absAudio],
    { encoding: "utf8" }
  ).trim()
);

// 2. Detect all pauses strictly longer than maxPauseSec (0.10s)
const silRes = spawnSync(
  ffmpegBin,
  ["-i", absAudio, "-af", `silencedetect=noise=${noiseDb}dB:d=${(maxPauseSec + 0.005).toFixed(3)}`, "-f", "null", "-"],
  { encoding: "utf8" }
);
const silenceOut = `${silRes.stdout || ""}\n${silRes.stderr || ""}`;

const starts = [...silenceOut.matchAll(/silence_start:\s*([0-9.]+)/g)].map((m) => parseFloat(m[1]));
const ends = [...silenceOut.matchAll(/silence_end:\s*([0-9.]+)/g)].map((m) => parseFloat(m[1]));
const silences = starts
  .map((s, i) => ({
    startSec: s,
    endSec: ends[i] ?? totalDurationSec,
  }))
  .filter((s) => s.endSec - s.startSec > maxPauseSec);

// 3. Build tightened sequential speech bursts (matching src/engine/audio/trimPauses.ts)
const speechPadSec = 0.015;
const rawWindows = [];
let cursor = 0;

for (const sil of silences) {
  const burstEnd = Math.min(totalDurationSec, sil.startSec + speechPadSec);
  if (burstEnd - cursor > 0.04) {
    rawWindows.push({
      start: Math.max(0, cursor - (cursor > 0 ? speechPadSec : 0)),
      end: burstEnd,
      pauseBefore: rawWindows.length === 0 ? Math.min(cursor, 0.04) : targetPauseSec,
      originalPause: rawWindows.length === 0 ? cursor : sil.startSec - cursor,
    });
  }
  cursor = Math.max(cursor, sil.endSec);
}

if (totalDurationSec - cursor > 0.04) {
  rawWindows.push({
    start: Math.max(0, cursor - (cursor > 0 ? speechPadSec : 0)),
    end: totalDurationSec,
    pauseBefore: rawWindows.length === 0 ? 0 : targetPauseSec,
  });
}

let tCursor = 0;
const segments = rawWindows.map((win, idx) => {
  tCursor += win.pauseBefore;
  const rawLen = Math.max(0.03, win.end - win.start);
  const tlLen = rawLen / rate;
  const seg = {
    index: idx,
    rawStartSec: Number(win.start.toFixed(4)),
    rawEndSec: Number(win.end.toFixed(4)),
    timelineStartSec: Number(tCursor.toFixed(4)),
    timelineEndSec: Number((tCursor + tlLen).toFixed(4)),
    playbackRate: rate,
    pauseBeforeSec: Number(win.pauseBefore.toFixed(4)),
  };
  tCursor += tlLen;
  return seg;
});

const finalEndSec = segments.length > 0 ? segments[segments.length - 1].timelineEndSec : totalDurationSec / rate;
const totalFrames = Math.ceil((finalEndSec + safetyPadSec) * fps);
const savedTotalSec = totalDurationSec / rate - finalEndSec;

console.log(`\n=== Tight Pause Analyzer: ${path.relative(ROOT, absAudio)} ===`);
console.log(`Raw Duration: ${totalDurationSec.toFixed(3)}s | Rate: ${rate}x | Max Pause: ${maxPauseSec.toFixed(2)}s -> ${targetPauseSec.toFixed(2)}s`);
console.log(`Trimmed ${silences.length} pause(s) > ${maxPauseSec.toFixed(2)}s (saved ~${savedTotalSec.toFixed(2)}s dead air!):`);
silences.forEach((s, i) => {
  const dur = s.endSec - s.startSec;
  console.log(`  [${i + 1}] ${s.startSec.toFixed(2)}s..${s.endSec.toFixed(2)}s (${dur.toFixed(2)}s -> ${targetPauseSec.toFixed(2)}s)`);
});
console.log(`Tightened Duration: ${(finalEndSec + safetyPadSec).toFixed(3)}s (${totalFrames} frames @ ${fps}fps)\n`);

if (dryRun) {
  console.log("[DRY RUN] No files written.");
  process.exit(0);
}

// 4. Write src/scenes/<slug>/voiceSegments.ts (if src/scenes/<slug> exists or create cleanly)
const scenesDir = path.join(ROOT, "src", "scenes", slug);
if (fs.existsSync(scenesDir)) {
  const tsOut = path.join(scenesDir, "voiceSegments.ts");
  fs.writeFileSync(
    tsOut,
    `import { TightVoiceSegment } from "../../engine";\n\n` +
      `export const VOICE_MAX_PAUSE_SEC = ${maxPauseSec};\n` +
      `export const VOICE_TIGHT_TOTAL_FRAMES = ${totalFrames};\n\n` +
      `export const VOICE_SEGMENTS: TightVoiceSegment[] = ${JSON.stringify(segments, null, 2)};\n`
  );
  console.log(`Wrote Remotion timing segments: ${path.relative(ROOT, tsOut)}`);
}

// 5. Render sample-accurate tightened voiceover-synced.mp3 with 5ms zero-click PCM fades
if (!noMp3) {
  const tmpDir = path.join(ROOT, ".remotion-tmp", `tighten-${slug}`);
  fs.rmSync(tmpDir, { recursive: true, force: true });
  fs.mkdirSync(tmpDir, { recursive: true });

  const applyPcmEdgeFade = (wavPath, fadeMs = 5) => {
    const buf = fs.readFileSync(wavPath);
    if (buf.length < 44) return;
    const dataIdx = buf.indexOf("data");
    if (dataIdx < 0) return;
    const pcmOffset = dataIdx + 8;
    const totalSamples = Math.floor((buf.length - pcmOffset) / 2);
    const fadeSamples = Math.min(Math.floor((44100 * fadeMs) / 1000), Math.floor(totalSamples / 3));
    for (let i = 0; i < fadeSamples; i++) {
      const g = i / Math.max(1, fadeSamples);
      const sStart = buf.readInt16LE(pcmOffset + i * 2);
      buf.writeInt16LE(Math.round(sStart * g), pcmOffset + i * 2);
      const endPos = pcmOffset + (totalSamples - 1 - i) * 2;
      const sEnd = buf.readInt16LE(endPos);
      buf.writeInt16LE(Math.round(sEnd * g), endPos);
    }
    fs.writeFileSync(wavPath, buf);
  };

  const gapWav = path.join(tmpDir, "gap.wav");
  execFileSync(ffmpegBin, [
    "-y", "-loglevel", "error", "-f", "lavfi", "-i", "anullsrc=r=44100:cl=mono",
    "-t", targetPauseSec.toFixed(4), "-acodec", "pcm_s16le", gapWav,
  ]);
  const padWav = path.join(tmpDir, "pad.wav");
  execFileSync(ffmpegBin, [
    "-y", "-loglevel", "error", "-f", "lavfi", "-i", "anullsrc=r=44100:cl=mono",
    "-t", safetyPadSec.toFixed(4), "-acodec", "pcm_s16le", padWav,
  ]);

  const concatEntries = [];
  for (const seg of segments) {
    if (seg.index > 0) {
      concatEntries.push(`file '${gapWav.replace(/\\/g, "/")}'`);
    }
    const segWav = path.join(tmpDir, `seg_${seg.index}.wav`);
    const afChain =
      Math.abs(rate - 1.0) < 0.001
        ? `atrim=start=${seg.rawStartSec}:end=${seg.rawEndSec},asetpts=PTS-STARTPTS`
        : `atrim=start=${seg.rawStartSec}:end=${seg.rawEndSec},asetpts=PTS-STARTPTS,atempo=${rate}`;
    execFileSync(ffmpegBin, [
      "-y", "-loglevel", "error", "-i", absAudio,
      "-af", afChain, "-ac", "1", "-ar", "44100", "-acodec", "pcm_s16le", segWav,
    ]);
    applyPcmEdgeFade(segWav, 5);
    concatEntries.push(`file '${segWav.replace(/\\/g, "/")}'`);
  }
  concatEntries.push(`file '${padWav.replace(/\\/g, "/")}'`);

  const concatTxt = path.join(tmpDir, "concat.txt");
  fs.writeFileSync(concatTxt, concatEntries.join("\n"), "utf8");

  const outMp3 = path.join(path.dirname(absAudio), "voiceover-synced.mp3");
  execFileSync(ffmpegBin, [
    "-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", concatTxt,
    "-c:a", "libmp3lame", "-b:a", "192k", outMp3,
  ]);
  fs.rmSync(tmpDir, { recursive: true, force: true });
  console.log(`Built tight click-free VO: ${path.relative(ROOT, outMp3)}`);
}
