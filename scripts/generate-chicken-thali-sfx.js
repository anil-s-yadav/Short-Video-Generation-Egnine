#!/usr/bin/env node
/**
 * Procedural WAV SFX Synthesizer for 180RS Chicken Thali Short.
 * Generates clean, zero-clipping 44.1kHz 16-bit mono PCM WAV effects in public/sfx/:
 *   - whoosh.wav  (soft airy transition swoosh between scenes)
 *   - unlock.wav  (crisp mechanical padlock click/pop on secret card unblur)
 *   - stamp.wav   (tight low thud on FIXED stamp and ₹380 red slash)
 *   - chime.wav   (clean bright coin/success chime on +₹19 and ₹80)
 */
const fs = require("node:fs");
const path = require("node:path");

const ROOT = path.resolve(__dirname, "..");
const SFX_DIR = path.join(ROOT, "public", "sfx");
const SAMPLE_RATE = 44100;

function writeWav(filePath, samples) {
  const numSamples = samples.length;
  const buffer = Buffer.alloc(44 + numSamples * 2);

  buffer.write("RIFF", 0);
  buffer.writeUInt32LE(36 + numSamples * 2, 4);
  buffer.write("WAVE", 8);
  buffer.write("fmt ", 12);
  buffer.writeUInt32LE(16, 16);
  buffer.writeUInt16LE(1, 20); // PCM
  buffer.writeUInt16LE(1, 22); // Mono
  buffer.writeUInt32LE(SAMPLE_RATE, 24);
  buffer.writeUInt32LE(SAMPLE_RATE * 2, 28);
  buffer.writeUInt16LE(2, 32);
  buffer.writeUInt16LE(16, 34);
  buffer.write("data", 36);
  buffer.writeUInt32LE(numSamples * 2, 40);

  for (let i = 0; i < numSamples; i++) {
    const clamped = Math.max(-1, Math.min(1, samples[i]));
    buffer.writeInt16LE(Math.round(clamped * 32767), 44 + i * 2);
  }
  fs.writeFileSync(filePath, buffer);
}

function createRng(seed = 180) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return (s / 4294967296) * 2 - 1;
  };
}

function synthSamples(durationSec, seed, fn) {
  const len = Math.floor(durationSec * SAMPLE_RATE);
  const out = new Float32Array(len);
  const rng = createRng(seed);
  for (let i = 0; i < len; i++) {
    out[i] = fn(i / SAMPLE_RATE, durationSec, rng, i);
  }
  const fadeSamples = Math.min(Math.floor(0.005 * SAMPLE_RATE), Math.floor(len / 4));
  for (let i = 0; i < fadeSamples; i++) {
    const g = i / fadeSamples;
    out[i] *= g;
    out[len - 1 - i] *= g;
  }
  return out;
}

const SFX_SPECS = {
  "whoosh.wav": () => {
    let lp1 = 0;
    let lp2 = 0;
    return synthSamples(0.28, 101, (t, d, rng) => {
      const env = Math.pow(Math.sin((Math.PI * t) / d), 1.35);
      const sweep = 0.06 + 0.16 * Math.sin((Math.PI * t) / d);
      const raw = rng();
      lp1 = lp1 + sweep * (raw - lp1);
      lp2 = lp2 + sweep * 0.68 * (lp1 - lp2);
      const air = (lp1 - lp2) * 1.9;
      const subTone = Math.sin(2 * Math.PI * (140 + 180 * (t / d)) * t) * 0.08;
      return (air + subTone) * env * 0.65;
    });
  },

  "unlock.wav": () => {
    return synthSamples(0.24, 202, (t, _d, rng) => {
      // Crisp padlock latch click at t=0 + mechanical pop at t=0.05s + bright release ping
      const click1 =
        (Math.sin(2 * Math.PI * 2400 * t) * 0.45 +
          Math.sin(2 * Math.PI * 3900 * t) * 0.25 +
          rng() * 0.35) *
        Math.exp(-t * 140);
      const dt2 = Math.max(0, t - 0.048);
      const click2 =
        t > 0.048
          ? (Math.sin(2 * Math.PI * (620 + 520 * (1 - Math.exp(-dt2 * 50))) * dt2) * 0.55 +
              Math.sin(2 * Math.PI * 1760 * dt2) * 0.3) *
            Math.exp(-dt2 * 36)
          : 0;
      const shimmer =
        t > 0.055
          ? Math.sin(2 * Math.PI * 1318.5 * (t - 0.055)) * Math.exp(-(t - 0.055) * 14) * 0.22
          : 0;
      return (click1 * 0.65 + click2 * 0.7 + shimmer) * 0.78;
    });
  },

  "stamp.wav": () => {
    return synthSamples(0.22, 303, (t, _d, rng) => {
      const lowEnv = Math.exp(-t * 28);
      const freq = 52 + 88 * Math.exp(-t * 60);
      const thud = Math.sin(2 * Math.PI * freq * t) * lowEnv * 0.8;
      const snapEnv = Math.exp(-t * 135);
      const snap = (Math.sin(2 * Math.PI * 1180 * t) * 0.28 + rng() * 0.42) * snapEnv;
      return (thud + snap) * 0.72;
    });
  },

  "chime.wav": () => {
    return synthSamples(0.55, 404, (t) => {
      const e1 = Math.exp(-t * 7.5);
      const dt2 = Math.max(0, t - 0.055);
      const e2 = t > 0.055 ? Math.exp(-dt2 * 6.5) : 0;
      const n1 =
        (Math.sin(2 * Math.PI * 1046.5 * t) * 0.48 +
          Math.sin(2 * Math.PI * 2093.0 * t) * 0.22) *
        e1;
      const n2 =
        t > 0.055
          ? (Math.sin(2 * Math.PI * 1567.98 * dt2) * 0.45 +
              Math.sin(2 * Math.PI * 2349.32 * dt2) * 0.18) *
            e2
          : 0;
      return (n1 + n2) * 0.68;
    });
  },
};

fs.mkdirSync(SFX_DIR, { recursive: true });
for (const [name, synth] of Object.entries(SFX_SPECS)) {
  const outPath = path.join(SFX_DIR, name);
  writeWav(outPath, synth());
  console.log(`Generated procedural SFX: public/sfx/${name}`);
}
