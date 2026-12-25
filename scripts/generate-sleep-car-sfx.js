#!/usr/bin/env node
/**
 * Procedural WAV SFX synthesizer for ParkedCarACShort (pure Node.js PCM — zero deps).
 * Generates crisp, documentary-grade WAV files into `public/assets/sfx/`.
 */
const fs = require("node:fs");
const path = require("node:path");

const OUT_DIR = path.resolve(__dirname, "..", "public", "sleep-in-car", "sfx");
const SR = 44100;

function writeWav(fileName, samples) {
  const n = samples.length;
  const buf = Buffer.alloc(44 + n * 2);
  buf.write("RIFF", 0);
  buf.writeUInt32LE(36 + n * 2, 4);
  buf.write("WAVE", 8);
  buf.write("fmt ", 12);
  buf.writeUInt32LE(16, 16);
  buf.writeUInt16LE(1, 20); // PCM
  buf.writeUInt16LE(1, 22); // mono
  buf.writeUInt32LE(SR, 24);
  buf.writeUInt32LE(SR * 2, 28);
  buf.writeUInt16LE(2, 32);
  buf.writeUInt16LE(16, 34);
  buf.write("data", 36);
  buf.writeUInt32LE(n * 2, 40);
  for (let i = 0; i < n; i++) {
    const v = Math.max(-1, Math.min(1, samples[i]));
    buf.writeInt16LE(Math.round(v * 32767), 44 + i * 2);
  }
  const full = path.join(OUT_DIR, fileName);
  fs.writeFileSync(full, buf);
  console.log(`[SFX] ${fileName} (${(n / SR).toFixed(2)}s, ${Math.round(buf.length / 1024)} KB)`);
}

function makeRng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296 - 0.5;
  };
}

function genSubTensionBed() {
  const dur = 40.5;
  const n = Math.floor(SR * dur);
  const out = new Float32Array(n);
  const rand = makeRng(42);
  let lp = 0;
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    const fadeIn = Math.min(1, t / 1.2);
    const fadeOut = t > dur - 2.0 ? Math.max(0, (dur - t) / 2.0) : 1;
    const slowMod = 0.78 + 0.22 * Math.sin(2 * Math.PI * 0.14 * t);
    const drone =
      0.42 * Math.sin(2 * Math.PI * 55 * t) +
      0.28 * Math.sin(2 * Math.PI * 82.41 * t + 0.5 * Math.sin(2 * Math.PI * 0.09 * t)) +
      0.16 * Math.sin(2 * Math.PI * 110.2 * t);
    const noise = rand() * 2;
    lp = lp * 0.992 + noise * 0.008;
    const breath = 0.18 * lp;
    const pulse = 0.08 * Math.sin(2 * Math.PI * 1.15 * t) * Math.sin(2 * Math.PI * 55 * t);
    out[i] = (drone * slowMod + breath + pulse) * fadeIn * fadeOut * 0.65;
  }
  writeWav("sub_tension_bed.wav", out);
}

function genReliefWarmPad() {
  const dur = 14.2;
  const n = Math.floor(SR * dur);
  const out = new Float32Array(n);
  // Warm Dmaj9 chord frequencies: D3, A3, C#4, E4, F#4
  const freqs = [146.83, 220.0, 277.18, 329.63, 369.99];
  const weights = [0.34, 0.26, 0.16, 0.14, 0.12];
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    const fadeIn = Math.min(1, t / 1.4);
    const fadeOut = t > dur - 1.2 ? Math.max(0, (dur - t) / 1.2) : 1;
    let s = 0;
    for (let k = 0; k < freqs.length; k++) {
      const detune = 1 + 0.0018 * Math.sin(2 * Math.PI * (0.12 + k * 0.04) * t);
      s += weights[k] * Math.sin(2 * Math.PI * freqs[k] * detune * t);
    }
    const swell = 0.8 + 0.2 * Math.sin(2 * Math.PI * 0.16 * t);
    out[i] = s * swell * fadeIn * fadeOut * 0.72;
  }
  writeWav("relief_warm_pad.wav", out);
}

function genThudWarning() {
  const dur = 0.55;
  const n = Math.floor(SR * dur);
  const out = new Float32Array(n);
  const rand = makeRng(99);
  let lp = 0;
  let phase = 0;
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    const env = Math.exp(-t * 9.5) * Math.min(1, t / 0.003);
    const f = 138 * Math.exp(-t * 16) + 38;
    phase += (2 * Math.PI * f) / SR;
    const sub = Math.sin(phase) * env;
    lp = lp * 0.88 + rand() * 0.12;
    const transient = lp * Math.exp(-t * 48) * 1.4;
    out[i] = Math.tanh((sub * 0.95 + transient * 0.45) * 1.35) * 0.92;
  }
  writeWav("thud_warning.wav", out);
}

function genWhooshCut() {
  const dur = 0.34;
  const n = Math.floor(SR * dur);
  const out = new Float32Array(n);
  const rand = makeRng(123);
  // Smooth warm 2-pole low-pass whoosh (zero harsh high-frequency hiss!)
  let lp1 = 0;
  let lp2 = 0;
  let lp3 = 0;
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    const u = t / dur;
    const env = Math.pow(Math.sin(Math.PI * Math.pow(u, 0.85)), 1.3);
    const cutoffHz = 240 + 420 * Math.sin(Math.PI * u);
    const a = 1 - Math.exp((-2 * Math.PI * cutoffHz) / SR);
    const w = rand() * 2;
    lp1 += a * (w - lp1);
    lp2 += a * (lp1 - lp2);
    lp3 += a * (lp2 - lp3);
    out[i] = Math.tanh(lp3 * 2.4) * env * 0.62;
  }
  writeWav("whoosh_cut.wav", out);
}

function genPopClean() {
  const dur = 0.14;
  const n = Math.floor(SR * dur);
  const out = new Float32Array(n);
  let phase = 0;
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    const env = Math.exp(-t * 36) * Math.min(1, t / 0.002);
    const f = 520 + 480 * Math.exp(-t * 42);
    phase += (2 * Math.PI * f) / SR;
    out[i] = (Math.sin(phase) * 0.8 + Math.sin(phase * 2) * 0.2) * env * 0.85;
  }
  writeWav("pop_clean.wav", out);
}

function genChimeSafe() {
  const dur = 0.95;
  const n = Math.floor(SR * dur);
  const out = new Float32Array(n);
  const partials = [
    [587.33, 0.45, 4.2], // D5
    [880.0, 0.30, 5.2],  // A5
    [1174.66, 0.20, 6.4], // D6
    [1760.0, 0.10, 8.0],  // A6
  ];
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    const att = Math.min(1, t / 0.006);
    let s = 0;
    for (const [f, amp, dec] of partials) {
      s += amp * Math.sin(2 * Math.PI * f * t) * Math.exp(-t * dec);
    }
    out[i] = s * att * 0.85;
  }
  writeWav("chime_safe.wav", out);
}

function genHeartbeatDrop() {
  const dur = 1.6;
  const n = Math.floor(SR * dur);
  const out = new Float32Array(n);
  function beat(t, t0, f0, amp, dec) {
    if (t < t0) return 0;
    const dt = t - t0;
    return amp * Math.sin(2 * Math.PI * (f0 * Math.exp(-dt * 4) + 32) * dt) * Math.exp(-dt * dec) * Math.min(1, dt / 0.008);
  }
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    const s = beat(t, 0.05, 78, 0.85, 8.0) + beat(t, 0.30, 64, 0.60, 9.5) + beat(t, 0.95, 68, 0.92, 3.6);
    out[i] = Math.tanh(s * 1.2) * 0.9;
  }
  writeWav("heartbeat_drop.wav", out);
}

fs.mkdirSync(OUT_DIR, { recursive: true });
genSubTensionBed();
genReliefWarmPad();
genThudWarning();
genWhooshCut();
genPopClean();
genChimeSafe();
genHeartbeatDrop();
console.log("[SFX] All procedural WAV SFX generated cleanly.");
