#!/usr/bin/env node
/**
 * Synthesizes an urgent dark rain-night thriller soundtrack for ElectricWireShort
 * at public/electric-wire/bgm.mp3 (never uses default.mp3).
 */
const fs = require("node:fs");
const path = require("node:path");
const { execFileSync } = require("node:child_process");

const ROOT = path.resolve(__dirname, "..");
const OUT_MP3 = path.join(ROOT, "public", "bgm", "rain-thriller.mp3");
const TMP_DIR = path.join(ROOT, ".remotion-tmp");
const TMP_WAV = path.join(TMP_DIR, "ew-bgm.wav");
const FFMPEG = path.join(
  ROOT,
  "node_modules",
  "@remotion",
  "compositor-win32-x64-msvc",
  "ffmpeg.exe"
);

function createRng(seed = 9091) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return (s / 4294967296) * 2 - 1;
  };
}

function lowpass(arr, sr, cutoffHz, q = 0.707) {
  const out = new Float32Array(arr.length);
  const w0 = (2 * Math.PI * cutoffHz) / sr;
  const alpha = Math.sin(w0) / (2 * q);
  const cosw0 = Math.cos(w0);
  const b0 = (1 - cosw0) / 2;
  const b1 = 1 - cosw0;
  const b2 = (1 - cosw0) / 2;
  const a0 = 1 + alpha;
  const a1 = -2 * cosw0;
  const a2 = 1 - alpha;
  let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
  for (let i = 0; i < arr.length; i++) {
    const x0 = arr[i];
    const y0 = (b0 / a0) * x0 + (b1 / a0) * x1 + (b2 / a0) * x2 - (a1 / a0) * y1 - (a2 / a0) * y2;
    out[i] = y0;
    x2 = x1; x1 = x0;
    y2 = y1; y1 = y0;
  }
  return out;
}

const sr = 44100;
const bpm = 122; // Snappy suspense urgency matching 1.2x edit pacing
const beatSec = 60 / bpm;
const sixteenthSec = beatSec / 4;
const totalSec = 52;
const n = Math.floor(sr * totalSec);
const rng = createRng(4111);

const subBus = new Float32Array(n);
const pianoL = new Float32Array(n);
const pianoR = new Float32Array(n);
const tickL = new Float32Array(n);
const tickR = new Float32Array(n);

// F#m -> D -> Bm -> C#7 urgent thriller ostinato
const bassRoots = [46.25, 36.71, 61.74, 69.3];
const arpNotes = [369.99, 440.0, 554.37, 659.25, 554.37, 440.0, 369.99, 493.88];
const totalSixteenths = Math.floor(totalSec / sixteenthSec);

for (let step = 0; step < totalSixteenths; step++) {
  const i0 = Math.floor(step * sixteenthSec * sr);
  const bar = Math.floor(step / 16);
  const stepInBar = step % 16;
  const chordIdx = bar % 4;
  const rootHz = bassRoots[chordIdx];

  // Tight pulsing bass ostinato on 8ths
  if (stepInBar % 2 === 0) {
    const accent = stepInBar % 4 === 0 ? 0.72 : 0.44;
    const dur = Math.floor(sr * 0.22);
    for (let j = 0; j < dur && i0 + j < n; j++) {
      const dt = j / sr;
      const env = Math.min(1, dt / 0.008) * Math.exp(-dt * 9.5);
      const sig = (Math.sin(2 * Math.PI * rootHz * dt) + Math.sin(2 * Math.PI * rootHz * 2 * dt) * 0.28) * env * accent;
      subBus[i0 + j] += sig;
    }
  }

  // Crisp soft thriller clockwork pulse
  if (stepInBar % 2 === 0) {
    const isDown = stepInBar % 4 === 0;
    const dur = Math.floor(sr * 0.03);
    let prev = 0;
    for (let j = 0; j < dur && i0 + j < n; j++) {
      const dt = j / sr;
      const r = rng();
      const hp = r - prev * 0.85;
      prev = r;
      const sig = hp * Math.exp(-dt * 120) * (isDown ? 0.24 : 0.12);
      tickL[i0 + j] += sig * (isDown ? 0.6 : 0.4);
      tickR[i0 + j] += sig * (isDown ? 0.4 : 0.6);
    }
  }

  // Felt piano dark mystery pluck every 8th
  if (stepInBar % 2 === 0) {
    const note = arpNotes[(stepInBar / 2) % arpNotes.length];
    const mul = chordIdx === 1 ? 0.8909 : chordIdx === 2 ? 0.7937 : 1.0;
    const f = note * mul;
    const dur = Math.floor(sr * 0.55);
    const pan = ((stepInBar / 2) % 2 === 0) ? 0.36 : 0.64;
    for (let j = 0; j < dur && i0 + j < n; j++) {
      const dt = j / sr;
      const env = Math.min(1, dt / 0.008) * Math.exp(-dt * 5.8);
      const tone =
        (Math.sin(2 * Math.PI * f * dt) * 0.68 + Math.sin(2 * Math.PI * f * 2 * dt) * Math.exp(-dt * 10) * 0.26) *
        env *
        0.24;
      pianoL[i0 + j] += tone * (1 - pan);
      pianoR[i0 + j] += tone * pan;
    }
  }
}

const subFiltered = lowpass(subBus, sr, 210, 0.95);
const delaySamples = Math.floor(sr * sixteenthSec * 3);
const dataSize = n * 4;
const wav = Buffer.alloc(44 + dataSize);
wav.write("RIFF", 0);
wav.writeUInt32LE(36 + dataSize, 4);
wav.write("WAVE", 8);
wav.write("fmt ", 12);
wav.writeUInt32LE(16, 16);
wav.writeUInt16LE(1, 20);
wav.writeUInt16LE(2, 22);
wav.writeUInt32LE(sr, 24);
wav.writeUInt32LE(sr * 4, 28);
wav.writeUInt16LE(4, 32);
wav.writeUInt16LE(16, 34);
wav.write("data", 36);
wav.writeUInt32LE(dataSize, 40);

for (let i = 0; i < n; i++) {
  const dIdx = i - delaySamples;
  const delL = dIdx >= 0 ? pianoR[dIdx] * 0.38 : 0;
  const delR = dIdx >= 0 ? pianoL[dIdx] * 0.38 : 0;
  const env = i < sr * 0.08 ? i / (sr * 0.08) : 1; // Keep hot right to end for seamless loop
  const l = Math.tanh((subFiltered[i] + pianoL[i] + delL + tickL[i]) * env * 0.95);
  const r = Math.tanh((subFiltered[i] + pianoR[i] + delR + tickR[i]) * env * 0.95);
  wav.writeInt16LE(Math.max(-32767, Math.min(32767, Math.round(l * 32000))), 44 + i * 4);
  wav.writeInt16LE(Math.max(-32767, Math.min(32767, Math.round(r * 32000))), 44 + i * 4 + 2);
}

fs.mkdirSync(TMP_DIR, { recursive: true });
fs.writeFileSync(TMP_WAV, wav);
execFileSync(
  FFMPEG,
  ["-y", "-loglevel", "error", "-i", TMP_WAV, "-codec:a", "libmp3lame", "-b:a", "192k", OUT_MP3],
  { stdio: "inherit" }
);
fs.unlinkSync(TMP_WAV);
console.log(`Generated urgent rain-thriller BGM: public/electric-wire/bgm.mp3 (${totalSec}s)`);
