#!/usr/bin/env node
/**
 * Custom Procedural SFX Generator for RealValuePsychologyShort:
 *   - `public/sfx/typewriter_sub.wav` (0.42s rapid mechanical typewriter keys + deep warm sub-bass swell for Scene 04 title badge)
 *   - `public/sfx/glitch_spark.wav`   (0.28s sharp electric brain glitch snap + spark sweep for Scene 05 clash labels)
 *   - `public/sfx/fail_slam.wav`      (0.36s heavy impact stamp thud + downward tension buzzer for Scene 09 FAIL stamp)
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const SFX_DIR = path.join(ROOT, "public", "sfx");
const SAMPLE_RATE = 44100;

function writeWav(filePath, samples, peakCeiling = 0.85) {
  const numSamples = samples.length;
  const buffer = Buffer.alloc(44 + numSamples * 2);
  buffer.write("RIFF", 0);
  buffer.writeUInt32LE(36 + numSamples * 2, 4);
  buffer.write("WAVE", 8);
  buffer.write("fmt ", 12);
  buffer.writeUInt32LE(16, 16);
  buffer.writeUInt16LE(1, 20);
  buffer.writeUInt16LE(1, 22);
  buffer.writeUInt32LE(SAMPLE_RATE, 24);
  buffer.writeUInt32LE(SAMPLE_RATE * 2, 28);
  buffer.writeUInt16LE(2, 32);
  buffer.writeUInt16LE(16, 34);
  buffer.write("data", 36);
  buffer.writeUInt32LE(numSamples * 2, 40);

  let peak = 0;
  for (let i = 0; i < numSamples; i++) {
    const a = Math.abs(samples[i]);
    if (a > peak) peak = a;
  }
  const gain = peak > peakCeiling ? peakCeiling / peak : 1.0;
  for (let i = 0; i < numSamples; i++) {
    const v = Math.max(-1, Math.min(1, samples[i] * gain));
    buffer.writeInt16LE(Math.round(v * 32767), 44 + i * 2);
  }
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, buffer);
}

function synth(dur, seed, fn) {
  const len = Math.floor(dur * SAMPLE_RATE);
  const out = new Float32Array(len);
  let s = seed >>> 0;
  const rng = () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return (s / 4294967296) * 2 - 1;
  };
  for (let i = 0; i < len; i++) {
    out[i] = fn(i / SAMPLE_RATE, dur, rng);
  }
  const fade = Math.min(Math.floor(0.004 * SAMPLE_RATE), Math.floor(len / 5));
  for (let i = 0; i < fade; i++) {
    const g = i / fade;
    out[i] *= g;
    out[len - 1 - i] *= g;
  }
  return out;
}

// 1. Typewriter 4-key mechanical cascade + deep 55Hz sub-bass drop
function buildTypewriterSub() {
  const keyTimes = [0.0, 0.045, 0.09, 0.145, 0.20];
  let hp = 0;
  let prev = 0;
  return synth(0.42, 701, (t, _d, rng) => {
    const n = rng();
    hp = 0.78 * (hp + n - prev);
    prev = n;

    let keys = 0;
    for (let k = 0; k < keyTimes.length; k++) {
      const dt = t - keyTimes[k];
      if (dt >= 0) {
        const pitch = 1950 + k * 210;
        keys +=
          (Math.sin(2 * Math.PI * pitch * dt) * 0.36 + hp * 0.55) *
          Math.exp(-dt * 75);
      }
    }
    const subFreq = 86 * Math.exp(-t * 3.8) + 42;
    const sub = Math.sin(2 * Math.PI * subFreq * t) * Math.exp(-t * 5.2) * 0.72;
    return keys * 0.72 + sub;
  });
}

// 2. Electric glitch / cognitive spark snap
function buildGlitchSpark() {
  let hp = 0;
  let prev = 0;
  return synth(0.28, 802, (t, d, rng) => {
    const n = rng();
    hp = 0.85 * (hp + n - prev);
    prev = n;

    const stutter = (Math.floor(t * 95) % 2 === 0 ? 1.0 : 0.25);
    const sweep = 3200 * Math.exp(-t * 9.0) + 280;
    const zap = Math.sin(2 * Math.PI * sweep * t + Math.sin(2 * Math.PI * 190 * t) * 2.2);
    const subPop = Math.sin(2 * Math.PI * 95 * t) * Math.exp(-t * 22);
    const env = Math.min(1, t / 0.004) * Math.exp(-t * 9.5);
    return (zap * 0.35 * stutter + hp * 0.45 * stutter + subPop * 0.45) * env;
  });
}

// 3. Heavy FAIL stamp slam + dark low thud
function buildFailSlam() {
  let hp = 0;
  let prev = 0;
  return synth(0.38, 903, (t, _d, rng) => {
    const n = rng();
    hp = 0.65 * (hp + n - prev);
    prev = n;

    const f = 145 * Math.exp(-t * 16) + 38;
    const impact = Math.sin(2 * Math.PI * f * t) * Math.exp(-t * 8.5) * 0.82;
    const slap = (Math.sin(2 * Math.PI * 380 * t) * 0.25 + hp * 0.6) * Math.exp(-t * 44);
    const buz = (Math.sin(2 * Math.PI * 98 * t) + 0.5 * Math.sin(2 * Math.PI * 147 * t)) * Math.exp(-t * 9.0) * 0.22;
    return impact + slap + buz;
  });
}

writeWav(path.join(SFX_DIR, "typewriter_sub.wav"), buildTypewriterSub(), 0.85);
writeWav(path.join(SFX_DIR, "glitch_spark.wav"), buildGlitchSpark(), 0.85);
writeWav(path.join(SFX_DIR, "fail_slam.wav"), buildFailSlam(), 0.85);
console.log("[DONE] Generated typewriter_sub.wav, glitch_spark.wav, fail_slam.wav");
