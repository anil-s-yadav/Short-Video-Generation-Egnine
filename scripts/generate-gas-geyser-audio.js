#!/usr/bin/env node
/**
 * Synthesizes a cinematic Dark Suspense & Investigative Mystery score
 * (Felt Piano minor ostinato + Warm Analog Sub-Bass + Eerie Strings Pad +
 *  Minimal Tension Pulse + Stereo Hall Reverb) into public/gas-geyser/bgm.mp3.
 */
const fs = require("node:fs");
const path = require("node:path");
const { execFileSync } = require("node:child_process");

const ROOT = path.resolve(__dirname, "..");
const OUT_MP3 = path.join(ROOT, "public", "bgm", "suspense-mystery.mp3");
const TMP_DIR = path.join(ROOT, ".remotion-tmp");
const TMP_WAV = path.join(TMP_DIR, "gas-geyser-mystery-bgm.wav");
const FFMPEG = path.join(
  ROOT,
  "node_modules",
  "@remotion",
  "compositor-win32-x64-msvc",
  "ffmpeg.exe"
);

function createRng(seed = 8421) {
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

// Multi-tap Schroeder stereo hall reverb for deep cinematic movie atmosphere
function applyStereoHallReverb(dryL, dryR, sr, wetMix = 0.34) {
  const n = dryL.length;
  const wetL = new Float32Array(n);
  const wetR = new Float32Array(n);
  const tapsL = [
    { ms: 29, g: 0.32 },
    { ms: 53, g: 0.25 },
    { ms: 89, g: 0.19 },
    { ms: 147, g: 0.14 },
    { ms: 223, g: 0.1 },
    { ms: 341, g: 0.06 },
  ];
  const tapsR = [
    { ms: 37, g: 0.31 },
    { ms: 67, g: 0.24 },
    { ms: 109, g: 0.18 },
    { ms: 163, g: 0.13 },
    { ms: 251, g: 0.09 },
    { ms: 379, g: 0.06 },
  ];

  for (const t of tapsL) {
    const d = Math.floor((t.ms / 1000) * sr);
    for (let i = d; i < n; i++) wetL[i] += dryL[i - d] * t.g + dryR[i - d] * (t.g * 0.35);
  }
  for (const t of tapsR) {
    const d = Math.floor((t.ms / 1000) * sr);
    for (let i = d; i < n; i++) wetR[i] += dryR[i - d] * t.g + dryL[i - d] * (t.g * 0.35);
  }

  const filtL = lowpass(wetL, sr, 2400, 0.7);
  const filtR = lowpass(wetR, sr, 2400, 0.7);
  const outL = new Float32Array(n);
  const outR = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    outL[i] = dryL[i] * (1 - wetMix * 0.3) + filtL[i] * wetMix;
    outR[i] = dryR[i] * (1 - wetMix * 0.3) + filtR[i] * wetMix;
  }
  return [outL, outR];
}

// Warm felt-piano hammer synthesis (inharmonic warm overtones + soft felt attack)
function addFeltPianoNote(bufL, bufR, startIdx, sr, freq, durSec, gain, pan = 0.5) {
  const n = bufL.length;
  const len = Math.floor(sr * durSec);
  for (let j = 0; j < len && startIdx + j < n; j++) {
    const t = j / sr;
    const attack = Math.min(1, t / 0.014);
    const decay1 = Math.exp(-t * 2.4);
    const decay2 = Math.exp(-t * 5.2);
    const fund = Math.sin(2 * Math.PI * freq * t);
    const oct = Math.sin(2 * Math.PI * (freq * 2.001) * t) * 0.34 * decay2;
    const third = Math.sin(2 * Math.PI * (freq * 3.003) * t) * 0.14 * Math.exp(-t * 8.5);
    const sub = Math.sin(2 * Math.PI * (freq * 0.5) * t) * 0.18 * decay1;
    const hammer = (j < sr * 0.012) ? Math.sin(2 * Math.PI * 160 * t) * (1 - t / 0.012) * 0.25 : 0;
    const sig = (fund * decay1 + oct + third + sub + hammer) * attack * gain;
    bufL[startIdx + j] += sig * (1 - pan);
    bufR[startIdx + j] += sig * pan;
  }
}

const sr = 44100;
const bpm = 96; // Slow brooding cinematic suspense tempo
const beatSec = 60 / bpm; // 0.625s
const eighthSec = beatSec / 2; // 0.3125s
const sixteenthSec = beatSec / 4; // 0.15625s
const totalSec = 94;
const n = Math.floor(sr * totalSec);
const rng = createRng(5193);

const pianoL = new Float32Array(n);
const pianoR = new Float32Array(n);
const padL = new Float32Array(n);
const padR = new Float32Array(n);
const subBus = new Float32Array(n);
const percL = new Float32Array(n);
const percR = new Float32Array(n);

// E minor / Dorian haunting documentary progression (Em -> Cmaj7 -> Am9 -> B7sus4)
const chordRoots = [41.2, 32.7, 55.0, 61.74]; // E1, C1, A1, B1
// High moody piano arpeggio patterns (notes in Hz)
const motifs = [
  [329.63, 392.0, 493.88, 659.25, 493.88, 392.0, 329.63, 440.0], // Em: E4 G4 B4 E5 ...
  [261.63, 329.63, 392.0, 493.88, 392.0, 329.63, 261.63, 392.0], // Cmaj7: C4 E4 G4 B4 ...
  [220.0, 261.63, 329.63, 493.88, 329.63, 261.63, 220.0, 329.63], // Am9: A3 C4 E4 B4 ...
  [246.94, 329.63, 369.99, 493.88, 369.99, 329.63, 246.94, 311.13], // B7sus4->B: B3 E4 F#4 B4 ...
];

const totalEighths = Math.floor(totalSec / eighthSec);

for (let step = 0; step < totalEighths; step++) {
  const t0 = step * eighthSec;
  const i0 = Math.floor(t0 * sr);
  const bar = Math.floor(step / 8); // 4/4 bar = 8 eighths = 2.5s
  const chordIdx = Math.floor(bar / 2) % 4;
  const stepInBar = step % 8;
  const rootHz = chordRoots[chordIdx];

  // 1. Haunting Felt Piano Suspense Ostinato on 8th notes
  const motif = motifs[chordIdx];
  const noteFreq = motif[stepInBar];
  const pan = 0.36 + (stepInBar % 4) * 0.09;
  const vel = stepInBar === 0 ? 0.34 : stepInBar === 4 ? 0.28 : 0.2;
  addFeltPianoNote(pianoL, pianoR, i0, sr, noteFreq, 1.45, vel, pan);

  // Low octave piano bass hit at bar start
  if (stepInBar === 0 && bar % 2 === 0) {
    addFeltPianoNote(pianoL, pianoR, i0, sr, rootHz * 2, 2.2, 0.36, 0.48);
  }

  // 2. Deep Suspense Heartbeat / Sub-Bass Boom on Beat 1 & Beat 3&
  if (stepInBar === 0 || stepInBar === 5) {
    const dur = Math.floor(sr * 0.55);
    const amp = stepInBar === 0 ? 0.65 : 0.36;
    for (let j = 0; j < dur && i0 + j < n; j++) {
      const dt = j / sr;
      const env = Math.min(1, dt / 0.022) * Math.exp(-dt * 4.5);
      const s = Math.sin(2 * Math.PI * rootHz * dt) + Math.sin(2 * Math.PI * rootHz * 2 * dt) * 0.25;
      subBus[i0 + j] += s * env * amp;
    }
  }

  // 3. Soft Muted Cinema Shaker/Clockwork Tick (subtle urgency without harshness)
  {
    const tickDur = Math.floor(sr * 0.032);
    const accent = stepInBar % 2 === 0 ? 0.18 : 0.09;
    let prev = 0;
    for (let j = 0; j < tickDur && i0 + j < n; j++) {
      const dt = j / sr;
      const raw = rng();
      const hp = raw - prev * 0.85;
      prev = raw;
      const sig = hp * Math.exp(-dt * 125) * accent;
      percL[i0 + j] += sig * (stepInBar % 2 === 0 ? 0.62 : 0.38);
      percR[i0 + j] += sig * (stepInBar % 2 === 0 ? 0.38 : 0.62);
    }
  }

  // 4. Slow Eerie Reverse-Cymbal Tension Swell every 4th bar
  if (bar % 4 === 3 && stepInBar === 0) {
    const sDur = Math.floor(sr * 2.5);
    let lp = 0;
    for (let j = 0; j < sDur && i0 + j < n; j++) {
      const p = j / sDur;
      const r = rng();
      lp += (0.015 + p * 0.14) * (r - lp);
      const env = Math.pow(p, 2.8) * (1 - Math.max(0, (p - 0.94) / 0.06)) * 0.2;
      percL[i0 + j] += lp * env * 0.9;
      percR[i0 + j] += lp * env;
    }
  }
}

// 5. Continuous Warm Dark Strings / Cello Drone Layer (detuned saw/triangle lowpassed)
for (let i = 0; i < n; i++) {
  const t = i / sr;
  const bar = Math.floor(t / (4 * beatSec));
  const chordIdx = Math.floor(bar / 2) % 4;
  const root = chordRoots[chordIdx] * 4; // E3..B3 cello register
  const fifth = root * 1.498;
  const swell = 0.65 + 0.35 * Math.sin(2 * Math.PI * 0.14 * t);

  const lSig =
    (Math.sin(2 * Math.PI * root * t) * 0.42 +
      Math.sin(2 * Math.PI * (root * 1.003) * t) * 0.3 +
      Math.sin(2 * Math.PI * fifth * t) * 0.22 +
      Math.sin(2 * Math.PI * (root * 2) * t) * 0.09) *
    0.16 *
    swell;
  const rSig =
    (Math.sin(2 * Math.PI * (root * 0.997) * t) * 0.42 +
      Math.sin(2 * Math.PI * root * t) * 0.3 +
      Math.sin(2 * Math.PI * (fifth * 1.002) * t) * 0.22 +
      Math.sin(2 * Math.PI * (root * 2) * t) * 0.09) *
    0.16 *
    swell;
  padL[i] = lSig;
  padR[i] = rSig;
}

// Mix + Hall Reverb on Piano & Pad + warm lowpass on sub
const subFiltered = lowpass(subBus, sr, 180, 0.95);
const dryMixL = new Float32Array(n);
const dryMixR = new Float32Array(n);
for (let i = 0; i < n; i++) {
  dryMixL[i] = pianoL[i] + padL[i];
  dryMixR[i] = pianoR[i] + padR[i];
}
const [revL, revR] = applyStereoHallReverb(dryMixL, dryMixR, sr, 0.42);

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
  let env = 1;
  if (i < sr * 0.2) env = i / (sr * 0.2);
  if (i > n - sr * 0.8) env = (n - i) / (sr * 0.8);
  const l = Math.tanh((revL[i] + subFiltered[i] + percL[i]) * env * 1.05);
  const r = Math.tanh((revR[i] + subFiltered[i] + percR[i]) * env * 1.05);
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
console.log(`Generated cinematic Suspense Mystery BGM: public/gas-geyser/bgm.mp3 (${totalSec}s)`);
