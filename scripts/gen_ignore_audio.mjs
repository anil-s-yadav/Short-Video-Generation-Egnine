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
 * 32-second seamless 90-BPM dark psychological tension beat (loops invisibly).
 * Designed with full phone/speaker presence (180-1600Hz dark minor plucks + low sub-kick)
 * so the music switch on "तो करें क्या?" hits unmistakably under -14 LUFS narration.
 */
function buildDarkControlBeat() {
  const bpm = 90;
  const beatSec = 60 / bpm; // 0.6667s -> 48 beats = 32.0000s exact loop
  const dur = beatSec * 48;
  let hpRim = 0;
  let prevRim = 0;

  // D minor brooding arpeggio (D3, A3, F3, E3 / Bb3, A3, G3, C#3) cycling cleanly every 16 eighth notes (3 cycles = 32s? Make 4 beats x 4 bars = 16 beats = 10.6667s -> 3 cycles = 32.0000s exact!)
  const stepDur = beatSec * 0.5; // 0.3333s eighth note (96 steps in 32s; 32 steps per 10.6667s cycle * 3 = 32s exact)
  const arpNotes = [
    146.83, 220.0, 174.61, 164.81, // D3, A3, F3, E3
    146.83, 233.08, 220.0, 174.61, // D3, Bb3, A3, F3
    130.81, 196.0, 174.61, 155.56, // C3, G3, F3, Eb3/D#3 (dark phrygian pull)
    138.59, 220.0, 164.81, 146.83, // C#3, A3, E3, D3 (harmonic minor tension!)
    146.83, 220.0, 174.61, 220.0,
    146.83, 233.08, 174.61, 155.56,
    130.81, 196.0, 233.08, 196.0,
    138.59, 174.61, 164.81, 138.59,
  ];

  return synthSamples(
    dur,
    404,
    (t, d, rng) => {
      const beatFloat = t / beatSec;
      const beatIdx = Math.floor(beatFloat);
      const bFrac = beatFloat - beatIdx;
      const barPos = beatIdx % 4;
      const bt = bFrac * beatSec;

      // 1. Punchy dark sub-kick on beats 0 & 2 with crisp 110->48Hz sweep + attack click for small speakers
      let kick = 0;
      if (barPos === 0 || barPos === 2) {
        const kf = 115 * Math.exp(-bt * 24) + 46;
        const click = Math.sin(2 * Math.PI * 620 * bt) * Math.exp(-bt * 55) * 0.22;
        kick = Math.sin(2 * Math.PI * kf * bt) * Math.exp(-bt * 7.2) * 0.58 + click;
      }

      // 2. Dark clockwork rim / snare snap on beats 1 & 3
      let rim = 0;
      if (barPos === 1 || barPos === 3) {
        const n = rng();
        hpRim = 0.72 * (hpRim + n - prevRim);
        prevRim = n;
        rim =
          (Math.sin(2 * Math.PI * 560 * bt) * 0.24 +
            Math.sin(2 * Math.PI * 1120 * bt) * 0.12 +
            hpRim * 0.34) *
          Math.exp(-bt * 34);
      }

      // 3. Dark minor piano/bell pluck arpeggio in 140-900 Hz band
      const stepIdx = Math.floor(t / stepDur);
      const st = t - stepIdx * stepDur;
      const noteFreq = arpNotes[stepIdx % arpNotes.length];
      const pluckEnv = Math.min(1, st / 0.005) * Math.exp(-st * 7.5);
      const pluck =
        (Math.sin(2 * Math.PI * noteFreq * st) * 0.42 +
          Math.sin(2 * Math.PI * noteFreq * 2.0 * st) * 0.24 +
          Math.sin(2 * Math.PI * noteFreq * 3.0 * st) * 0.10) *
        pluckEnv *
        0.52;

      // 4. Low brooding minor chord pad (D2, A2, F3) breathing over 32s exact integer cycle
      const breath = 0.78 + 0.22 * Math.sin((2 * Math.PI * 4 * t) / d);
      const pad =
        (Math.sin(2 * Math.PI * 73.42 * t) * 0.22 +
          Math.sin(2 * Math.PI * 110.0 * t) * 0.18 +
          Math.sin(2 * Math.PI * 174.61 * t) * 0.08) *
        breath;

      return kick + rim + pluck + pad;
    },
    { loopSafe: true }
  );
}

writeWav(path.join(SFX_DIR, "gold_swipe.wav"), buildGoldSwipe(), 0.85);
writeWav(path.join(SFX_DIR, "chess_clack.wav"), buildChessClack(), 0.85);
writeWav(path.join(SFX_DIR, "tension_pulse.wav"), buildTensionPulse(), 0.85);

const beatWav = path.join(ROOT, ".remotion-tmp", "dark-control-beat.wav");
const beatMp3 = path.join(BGM_DIR, "dark-control-beat.mp3");
writeWav(beatWav, buildDarkControlBeat(), 0.78);
execFileSync(
  FFMPEG,
  ["-y", "-loglevel", "error", "-i", beatWav, "-af", "loudnorm=I=-14.5:TP=-1.5:LRA=7", "-codec:a", "libmp3lame", "-b:a", "192k", beatMp3],
  { stdio: "pipe" }
);
fs.rmSync(beatWav, { force: true });

console.log("[DONE] Generated gold_swipe.wav, chess_clack.wav, tension_pulse.wav, and bgm/dark-control-beat.mp3!");
