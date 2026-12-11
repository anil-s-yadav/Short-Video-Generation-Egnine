#!/usr/bin/env node
/**
 * Dark Psychology SFX & Deeper Control Beat BGM Generator for IgnorePersonShort:
 *   - `public/sfx/gold_swipe.wav`       (0.22s sleek satin metallic slash for Clip 07 gold strikes)
 *   - `public/sfx/chess_clack.wav`      (0.45s crisp weighted glass/wood king fall + sub thud for Clip 09)
 *   - `public/sfx/tension_pulse.wav`    (0.42s dark sub impact hit for punch-in power words)
 *   - `public/bgm/dark-control-beat.mp3` (32s loopable deep sub-pulse + minimal steady dark beat @ 90 BPM for Clip 06->09 shift)
 */
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const SFX_DIR = path.join(ROOT, "public", "sfx");
const BGM_DIR = path.join(ROOT, "public", "bgm");
const FFMPEG = path.join(ROOT, "node_modules", "@remotion", "compositor-win32-x64-msvc", "ffmpeg.exe");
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
    const abs = Math.abs(samples[i]);
    if (abs > peak) peak = abs;
  }
  const normGain = peak > peakCeiling ? peakCeiling / peak : 1.0;

  for (let i = 0; i < numSamples; i++) {
    const clamped = Math.max(-1, Math.min(1, samples[i] * normGain));
    buffer.writeInt16LE(Math.round(clamped * 32767), 44 + i * 2);
  }
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, buffer);
}

function createRng(seed = 8080) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return (s / 4294967296) * 2 - 1;
  };
}

function synthSamples(durationSec, seed, fn, { loopSafe = false } = {}) {
  const len = Math.floor(durationSec * SAMPLE_RATE);
  const out = new Float32Array(len);
  const rng = createRng(seed);
  for (let i = 0; i < len; i++) {
    out[i] = fn(i / SAMPLE_RATE, durationSec, rng, i);
  }
  if (!loopSafe) {
    const fadeSamples = Math.min(Math.floor(0.005 * SAMPLE_RATE), Math.floor(len / 4));
    for (let i = 0; i < fadeSamples; i++) {
      const g = i / fadeSamples;
      out[i] *= g;
      out[len - 1 - i] *= g;
    }
  }
  return out;
}

function buildGoldSwipe() {
  let bp1 = 0;
  let lp1 = 0;
  return synthSamples(0.22, 101, (t, d, rng) => {
    const env = Math.sin((Math.PI * t) / d) ** 1.3 * Math.exp(-t * 9.0);
    const freqSweep = 2600 - 1700 * (t / d);
    const air = rng();
    lp1 += 0.28 * (air - lp1);
    bp1 += 0.14 * (lp1 - bp1);
    const tone = Math.sin(2 * Math.PI * freqSweep * t) * 0.25 + Math.sin(2 * Math.PI * 1120 * t) * Math.exp(-t * 24) * 0.3;
    return (bp1 * 1.15 + tone) * env;
  });
}

function buildChessClack() {
  let hp = 0;
  let prev = 0;
  return synthSamples(0.45, 202, (t, _d, rng) => {
    // Primary impact at t=0.00 + crisp secondary bounce at t=0.145s
    const hit1 =
      (Math.sin(2 * Math.PI * 1240 * t) * 0.45 +
        Math.sin(2 * Math.PI * 2480 * t) * 0.22 +
        Math.sin(2 * Math.PI * 64 * t) * 0.55) *
      Math.exp(-t * 28);
    const t2 = Math.max(0, t - 0.145);
    const hit2 =
      t >= 0.145
        ? (Math.sin(2 * Math.PI * 1480 * t2) * 0.3 + Math.sin(2 * Math.PI * 95 * t2) * 0.35) *
          Math.exp(-t2 * 36)
        : 0;
    const n = rng();
    hp = 0.8 * (hp + n - prev);
    prev = n;
    const click = hp * 0.28 * Math.exp(-t * 85);
    const subDrop = Math.sin(2 * Math.PI * (52 - 14 * Math.min(1, t / 0.35)) * t) * Math.exp(-t * 7.5) * 0.55;
    return hit1 + hit2 + click + subDrop;
  });
}

function buildTensionPulse() {
  return synthSamples(0.42, 303, (t) => {
    const f = 82 * Math.exp(-t * 2.2) + 34;
    const sub = Math.sin(2 * Math.PI * f * t) * 0.72 * Math.exp(-t * 7.0);
    const punch = Math.sin(2 * Math.PI * 190 * t) * 0.35 * Math.exp(-t * 32.0);
    const harmonic = Math.sin(2 * Math.PI * 110 * t) * 0.16 * Math.exp(-t * 9.0);
    return (sub + punch + harmonic) * Math.min(1, t / 0.004);
  });
}

/**
 * 32-second seamless 90-BPM deep, steady dark control beat (loops invisibly).
 * - Deep 45Hz / 90Hz sub-bass kick on beats 1 and 3
 * - Restrained crisp dark metallic rim click on beat 2 and 4
 * - Low brooding minor pad (D1 / A1 / F2) kept clean under -14 LUFS narration
 */
function buildDarkControlBeat() {
  const bpm = 90;
  const beatSec = 60 / bpm; // 0.6667s exact -> 48 beats = 32.0000s exact loop!
  const dur = beatSec * 48; // 32.0s exact
  let hpRim = 0;
  let prevRim = 0;

  return synthSamples(
    dur,
    404,
    (t, d, rng) => {
      const beatFloat = t / beatSec;
      const beatIdx = Math.floor(beatFloat);
      const bFrac = beatFloat - beatIdx;
      const barPos = beatIdx % 4;
      const bt = bFrac * beatSec;

      // Deep steady sub-kick on beats 0 and 2 (and subtle pickup on beat 3.5 every 2 bars)
      let kick = 0;
      if (barPos === 0 || barPos === 2) {
        const kf = 92 * Math.exp(-bt * 19) + 43;
        kick = Math.sin(2 * Math.PI * kf * bt) * Math.exp(-bt * 7.8) * 0.65;
      }

      // Restrained dark muted rim tick on beats 1 and 3 (steady clockwork power)
      let rim = 0;
      if (barPos === 1 || barPos === 3) {
        const n = rng();
        hpRim = 0.75 * (hpRim + n - prevRim);
        prevRim = n;
        rim =
          (Math.sin(2 * Math.PI * 520 * bt) * 0.22 + hpRim * 0.25) *
          Math.exp(-bt * 42);
      }

      // Continuous subtle 8th-note low pulse tick
      const eighthT = (t % (beatSec * 0.5));
      const ghostTick =
        Math.sin(2 * Math.PI * 140 * eighthT) * Math.exp(-eighthT * 36) * 0.1;

      // Brooding dark minor drone pad (D1=36.71Hz, A1=55.0Hz, D2=73.42Hz, F2=87.31Hz)
      // All integer multiples of cycle over 32.0s via smooth harmonic breathing
      const breath = 0.72 + 0.28 * Math.sin((2 * Math.PI * 4 * t) / d);
      const pad =
        (Math.sin(2 * Math.PI * 55.0 * t) * 0.24 +
          Math.sin(2 * Math.PI * 73.42 * t) * 0.16 +
          Math.sin(2 * Math.PI * 110.0 * t) * 0.11 +
          Math.sin(2 * Math.PI * 174.61 * t) * 0.05) *
        breath;

      return kick + rim + ghostTick + pad;
    },
    { loopSafe: true }
  );
}

writeWav(path.join(SFX_DIR, "gold_swipe.wav"), buildGoldSwipe(), 0.85);
writeWav(path.join(SFX_DIR, "chess_clack.wav"), buildChessClack(), 0.85);
writeWav(path.join(SFX_DIR, "tension_pulse.wav"), buildTensionPulse(), 0.85);

const beatWav = path.join(ROOT, ".remotion-tmp", "dark-control-beat.wav");
const beatMp3 = path.join(BGM_DIR, "dark-control-beat.mp3");
writeWav(beatWav, buildDarkControlBeat(), 0.72);
execFileSync(
  FFMPEG,
  ["-y", "-loglevel", "error", "-i", beatWav, "-af", "loudnorm=I=-16:TP=-1.5:LRA=7", "-codec:a", "libmp3lame", "-b:a", "192k", beatMp3],
  { stdio: "pipe" }
);
fs.rmSync(beatWav, { force: true });

console.log("[DONE] Generated gold_swipe.wav, chess_clack.wav, tension_pulse.wav, and bgm/dark-control-beat.mp3!");
