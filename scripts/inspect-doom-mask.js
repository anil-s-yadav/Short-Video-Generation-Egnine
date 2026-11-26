const { spawnSync, execSync } = require("child_process");
const fs = require("fs");
const path = require("path");

const doomDir = path.join(__dirname, "..", "public", "doom-mask");
const tmpDir = path.join(__dirname, "..", "tmp_doom_inspect");
fs.mkdirSync(tmpDir, { recursive: true });

function readWavSamples(wavPath) {
  const buf = fs.readFileSync(wavPath);
  const idx = buf.indexOf("data");
  const offset = idx !== -1 ? idx + 8 : 44;
  return buf.subarray(offset);
}

// 1. Decode voiceover.mp3 to 8kHz mono PCM WAV for sample-accurate pause/word burst detection
const voMp3 = path.join(doomDir, "voiceover.mp3");
const voWav = path.join(tmpDir, "vo.wav");
console.log("=== 1. Extracting voiceover PCM envelope ===");
execSync(`npx remotion ffmpeg -i "${voMp3}" -ac 1 -ar 8000 -f wav -acodec pcm_s16le "${voWav}" -y`, {
  stdio: "inherit",
});

const raw = readWavSamples(voWav);
const sampleRate = 8000;
const samplesPerWindow = 400; // 50ms windows
const totalSamples = Math.floor(raw.length / 2);
const totalSec = totalSamples / sampleRate;
console.log(`Decoded ${totalSamples} samples (${totalSec.toFixed(3)}s)`);

const windows = [];
for (let i = 0; i < totalSamples; i += samplesPerWindow) {
  let sumSq = 0;
  let peak = 0;
  const end = Math.min(i + samplesPerWindow, totalSamples);
  for (let j = i; j < end; j++) {
    const val = raw.readInt16LE(j * 2) / 32768;
    sumSq += val * val;
    if (Math.abs(val) > peak) peak = Math.abs(val);
  }
  const rms = Math.sqrt(sumSq / (end - i));
  windows.push({ t: i / sampleRate, rms, peak });
}

// Find pauses where RMS < 0.015 for >= 150ms (3+ consecutive windows)
const pauses = [];
let inPause = false;
let pauseStart = 0;
for (let i = 0; i < windows.length; i++) {
  const isSilent = windows[i].rms < 0.015;
  if (isSilent && !inPause) {
    inPause = true;
    pauseStart = windows[i].t;
  } else if (!isSilent && inPause) {
    inPause = false;
    const pauseEnd = windows[i].t;
    if (pauseEnd - pauseStart >= 0.14) {
      pauses.push({
        start: Number(pauseStart.toFixed(2)),
        end: Number(pauseEnd.toFixed(2)),
        mid: Number(((pauseStart + pauseEnd) / 2).toFixed(2)),
        dur: Number((pauseEnd - pauseStart).toFixed(2)),
      });
    }
  }
}
if (inPause) {
  const pauseEnd = totalSec;
  pauses.push({
    start: Number(pauseStart.toFixed(2)),
    end: Number(pauseEnd.toFixed(2)),
    mid: Number(((pauseStart + pauseEnd) / 2).toFixed(2)),
    dur: Number((pauseEnd - pauseStart).toFixed(2)),
  });
}

console.log(`Found ${pauses.length} speech pauses:`);
pauses.forEach((p, idx) => {
  console.log(`  P${String(idx + 1).padStart(2, "0")}: ${p.start.toFixed(2)}s -> ${p.end.toFixed(2)}s (dur ${p.dur.toFixed(2)}s, mid ${p.mid.toFixed(2)}s)`);
});

const speechSegments = [];
let lastEnd = 0;
for (const p of pauses) {
  if (p.start - lastEnd > 0.05) {
    speechSegments.push({ start: Number(lastEnd.toFixed(2)), end: p.start });
  }
  lastEnd = p.end;
}
if (totalSec - lastEnd > 0.05) {
  speechSegments.push({ start: Number(lastEnd.toFixed(2)), end: Number(totalSec.toFixed(2)) });
}
console.log("\nSpeech bursts:");
speechSegments.forEach((s, idx) => {
  console.log(`  S${String(idx + 1).padStart(2, "0")}: ${s.start.toFixed(2)}s -> ${s.end.toFixed(2)}s (len ${(s.end - s.start).toFixed(2)}s)`);
});

fs.writeFileSync(path.join(tmpDir, "vo-analysis.json"), JSON.stringify({ totalSec, pauses, speechSegments }, null, 2));

// 2. Check trailer frames extraction (every 2 seconds in a single ffmpeg pass)
const trailerPath = path.join(doomDir, "Avengers-Doomsday-trailer.mp4");
const framesDir = path.join(tmpDir, "frames");
fs.mkdirSync(framesDir, { recursive: true });
console.log("\n=== 2. Extracting trailer keyframes (every 2s) ===");
const ff = spawnSync(
  "npx",
  [
    "remotion",
    "ffmpeg",
    "-i",
    trailerPath,
    "-r",
    "0.5",
    "-vf",
    "scale=480:-1",
    "-q:v",
    "6",
    path.join(framesDir, "f_%03d.jpg"),
    "-y",
  ],
  { encoding: "utf-8", shell: true }
);
console.log("FFmpeg exit code:", ff.status);
if (ff.status !== 0) {
  console.error("Stderr:", (ff.stderr || "").slice(-500));
} else {
  const extracted = fs.readdirSync(framesDir).filter((f) => f.endsWith(".jpg"));
  console.log(`Extracted ${extracted.length} frames into tmp_doom_inspect/frames/`);
}

// 3. Check padlock & lock-clicking SFX peak timestamps
console.log("\n=== 3. Checking long SFX files for crisp impact offsets ===");
for (const sfxName of ["padlock-chain-lock-unlock.mp3", "lock-clicking.mp3"]) {
  const sfxPath = path.join(__dirname, "..", "public", "sfx", sfxName);
  const sfxWav = path.join(tmpDir, sfxName + ".wav");
  execSync(`npx remotion ffmpeg -i "${sfxPath}" -ac 1 -ar 8000 -f wav -acodec pcm_s16le "${sfxWav}" -y`, {
    stdio: "ignore",
  });
  const sBuf = readWavSamples(sfxWav);
  const sWin = 400; // 50ms
  const sPeaks = [];
  for (let i = 0; i < Math.floor(sBuf.length / 2); i += sWin) {
    let pk = 0;
    const end = Math.min(i + sWin, Math.floor(sBuf.length / 2));
    for (let j = i; j < end; j++) {
      const v = Math.abs(sBuf.readInt16LE(j * 2) / 32768);
      if (v > pk) pk = v;
    }
    if (pk > 0.25) {
      sPeaks.push({ t: Number((i / 8000).toFixed(2)), pk: Number(pk.toFixed(2)) });
    }
  }
  console.log(`${sfxName} top peaks (first 20):`, sPeaks.slice(0, 20));
}

// 4. Resize generated charcoal paper bg -> 1080x1920 public/doom-mask/bg-paper.jpg
const genPaper = "C:\\Users\\user\\.gemini\\antigravity\\brain\\7c81635c-7333-4267-926d-a2be1f61f503\\dark_crumpled_charcoal_paper_bg_1795601236082.jpg";
const dstPaper = path.join(doomDir, "bg-paper.jpg");
execSync(`npx remotion ffmpeg -i "${genPaper}" -vf "scale=1080:1920" -q:v 2 "${dstPaper}" -y`, { stdio: "ignore" });
console.log("\nSaved 1080x1920 bg-paper.jpg cleanly!");

// 5. Try converting krish_evans.png (AVIF) -> krish_evans_clean.jpg in tmp to inspect
const krishSrc = path.join(doomDir, "krish_evans.png");
const krishPreview = path.join(tmpDir, "krish_evans_preview.jpg");
try {
  execSync(`npx remotion ffmpeg -i "${krishSrc}" "${krishPreview}" -y`, { stdio: "ignore" });
  console.log("Decoded krish_evans.png successfully to preview JPEG!");
} catch (e) {
  console.log("FFmpeg could not directly decode AVIF krish_evans.png:", e.message);
}
