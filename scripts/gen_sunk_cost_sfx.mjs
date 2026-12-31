#!/usr/bin/env node
/**
 * Procedural SFX Generator for Short #3 (Sunk Cost Fallacy / leave-people-psycology):
 *   - `public/sfx/projector_crackle.wav` (6.5s old 35mm cinema projector purr + subtle static crackle)
 *   - `public/sfx/sand_clock.wav`        (4.5s soft pouring sand texture + muted slow 1Hz clock tick)
 *   - `public/sfx/tension_riser.wav`     (4.2s rising dark tension drone building cleanly to EOF cut)
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const SFX_DIR = path.join(ROOT, "public", "sfx");
const SAMPLE_RATE = 44100;

function writeWav(filePath, samples, peakCeiling = 0.80) {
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

function synth(dur, seed, fn, { fadeOut = true } = {}) {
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
  const fade = Math.min(Math.floor(0.015 * SAMPLE_RATE), Math.floor(len / 5));
  for (let i = 0; i < fade; i++) {
    const g = i / fade;
    out[i] *= g;
    if (fadeOut) out[len - 1 - i] *= g;
  }
  return out;
}

// 1. Old 35mm cinema projector motor hum (24fps shutter pulse) + subtle vinyl/film crackle
function buildProjectorCrackle() {
  let lp = 0;
  let hp = 0;
  let prev = 0;
  return synth(6.5, 3501, (t, _d, rng) => {
    const n = rng();
    lp = lp * 0.96 + n * 0.04;
    hp = 0.86 * (hp + n - prev);
    prev = n;

    const motorHum = Math.sin(2 * Math.PI * 54 * t) * 0.24 + Math.sin(2 * Math.PI * 108 * t) * 0.12;
    const shutterPulse = 0.55 + 0.45 * Math.sin(2 * Math.PI * 24 * t);
    const mechWhir = lp * 0.85 * shutterPulse;
    const pop = Math.abs(n) > 0.994 ? (n > 0 ? 1 : -1) * 0.65 : 0;
    const crackle = hp * 0.12 + pop;
    return motorHum * 0.5 + mechWhir * 0.5 + crackle * 0.45;
  });
}

// 2. Soft pouring sand hiss + muted slow clock ticks every 0.95s
function buildSandClock() {
  let bp = 0;
  let lp = 0;
  return synth(4.5, 8802, (t, _d, rng) => {
    const n = rng();
    lp = lp * 0.72 + n * 0.28;
    bp = bp * 0.85 + (n - lp) * 0.15;

    const sandFlow = bp * (0.35 + 0.12 * Math.sin(2 * Math.PI * 0.4 * t));
    const tickPeriod = 0.95;
    const dt = t % tickPeriod;
    const tickTone = Math.sin(2 * Math.PI * 1180 * dt) * 0.35 + Math.sin(2 * Math.PI * 420 * dt) * 0.45;
    const tickEnv = dt < 0.08 ? Math.exp(-dt * 85) : 0;
    return sandFlow * 0.45 + tickTone * tickEnv * 0.65;
  });
}

// 3. Rising dark tension hum (builds steadily up to final frame hard cut)
function buildTensionRiser() {
  let phase1 = 0;
  let phase2 = 0;
  let lp = 0;
  return synth(
    4.2,
    1099,
    (t, d, rng) => {
      const p = Math.min(1, t / d);
      const f1 = 48 + 38 * (p * p);
      const f2 = 96 + 86 * (p * p);
      phase1 += (2 * Math.PI * f1) / SAMPLE_RATE;
      phase2 += (2 * Math.PI * f2) / SAMPLE_RATE;
      lp = lp * 0.93 + rng() * 0.07;

      const env = 0.18 + 0.82 * Math.pow(p, 1.45);
      const shimmer = Math.sin(phase1) * 0.55 + Math.sin(phase2) * 0.28 + lp * 0.45;
      return shimmer * env;
    },
    { fadeOut: false }
  );
}

writeWav(path.join(SFX_DIR, "projector_crackle.wav"), buildProjectorCrackle(), 0.75);
writeWav(path.join(SFX_DIR, "sand_clock.wav"), buildSandClock(), 0.75);
writeWav(path.join(SFX_DIR, "tension_riser.wav"), buildTensionRiser(), 0.82);
console.log("[SFX] Generated projector_crackle.wav, sand_clock.wav, tension_riser.wav");
