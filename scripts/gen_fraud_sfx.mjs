#!/usr/bin/env node
/**
 * Procedural SFX & Suspense Drone Generator for FraudCallShort (`public/sfx/`).
 * Generates clean, zero-clipping 44.1kHz 16-bit mono PCM WAV files:
 *   - phone_vibrate.wav  (0.45s realistic mobile buzz on wooden desk)
 *   - sub_boom.wav       (deep tension sub drop on "'हेलो' मत बोलना!")
 *   - whoosh.wav         (fast crisp cut transition)
 *   - trap_snap.wav      (sharp metallic/electric snare snap on Scene 03)
 *   - bot_hum.wav        (eerie robotic low drone swell on Scene 04)
 *   - radar_stamp.wav    (quick lock-on ping + heavy stamp thud on ACTIVE ✓)
 *   - spam_pings.wav     (rapid cluster of 6 phone alert pings on Scene 06)
 *   - tick.wav           (crisp clock tick for 3... 2... 1...)
 *   - call_end.wav       (classic downward two-tone disconnect beep on CALL ENDED ✓)
 *   - chime.wav          (clean subtle lift on final question)
 *   - fraud_drone.wav    (seamless 2.0s dark pulsing bass drone for Scenes 01-06)
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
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
  const normGain = peak > 0.88 ? 0.85 / peak : 1.0;

  for (let i = 0; i < numSamples; i++) {
    const clamped = Math.max(-1, Math.min(1, samples[i] * normGain));
    buffer.writeInt16LE(Math.round(clamped * 32767), 44 + i * 2);
  }
  fs.writeFileSync(filePath, buffer);
}

function createRng(seed = 2026) {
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

const SFX_SPECS = {
  // 0.45s realistic double-pulse mobile buzz on wooden desk
  "phone_vibrate.wav": () => {
    let lp = 0;
    return synthSamples(0.45, 11, (t, _d, rng) => {
      const pulse1 = t < 0.19 ? Math.sin((Math.PI * t) / 0.19) ** 0.55 : 0;
      const pulse2 =
        t >= 0.23 && t <= 0.44 ? Math.sin((Math.PI * (t - 0.23)) / 0.21) ** 0.55 : 0;
      const env = Math.max(pulse1, pulse2);
      const motor =
        Math.sin(2 * Math.PI * 148 * t) * 0.55 +
        Math.sin(2 * Math.PI * 296 * t) * 0.28 +
        Math.sin(2 * Math.PI * 444 * t) * 0.12;
      lp = lp + 0.18 * (rng() - lp);
      const deskRattle = lp * (0.45 + 0.55 * Math.sin(2 * Math.PI * 58 * t));
      return (motor * 0.72 + deskRattle * 0.35) * env * 0.75;
    });
  },

  // Deep cinematic tension boom for "'हेलो' मत बोलना!"
  "sub_boom.wav": () => {
    let phase = 0;
    let lp = 0;
    return synthSamples(0.65, 22, (t, _d, rng) => {
      const freq = 38 + 86 * Math.exp(-t * 16);
      phase += (2 * Math.PI * freq) / SAMPLE_RATE;
      const subEnv = Math.exp(-t * 5.2);
      const sub = Math.sin(phase) * 0.85 + Math.sin(phase * 2) * 0.18;
      lp = lp + 0.12 * (rng() - lp);
      const hit = lp * Math.exp(-t * 28) * 0.45;
      return (sub * subEnv + hit) * 0.8;
    });
  },

  // Fast crisp cut transition
  "whoosh.wav": () => {
    let lp1 = 0;
    let lp2 = 0;
    return synthSamples(0.26, 33, (t, d, rng) => {
      const env = Math.pow(Math.sin((Math.PI * t) / d), 1.3);
      const cutoff = 0.08 + 0.22 * Math.sin((Math.PI * t) / d);
      const n = rng();
      lp1 += cutoff * (n - lp1);
      lp2 += cutoff * 0.64 * (lp1 - lp2);
      const air = (lp1 - lp2) * 2.2;
      const body = Math.sin(2 * Math.PI * (150 + 210 * (t / d)) * t) * 0.08;
      return (air + body) * env * 0.65;
    });
  },

  // Sharp metallic/electric snare snap on Scene 03
  "trap_snap.wav": () => {
    let lp = 0;
    return synthSamples(0.24, 44, (t, _d, rng) => {
      const transient = Math.exp(-t * 75);
      const ringEnv = Math.exp(-t * 19);
      const snare = (rng() * 0.75 + Math.sin(2 * Math.PI * 240 * t) * 0.35) * transient;
      lp += 0.35 * (rng() - lp);
      const metallic =
        (Math.sin(2 * Math.PI * 880 * t) * 0.35 +
          Math.sin(2 * Math.PI * 1340 * t) * 0.25 +
          Math.sin(2 * Math.PI * 2180 * t) * 0.16) *
        ringEnv;
      const zap = Math.sin(2 * Math.PI * (1650 * Math.exp(-t * 26) + 220) * t) * Math.exp(-t * 22) * 0.3;
      return (snare * 0.6 + metallic * 0.45 + zap + lp * transient * 0.25) * 0.78;
    });
  },

  // Short eerie low robotic drone swell on Scene 04
  "bot_hum.wav": () => {
    return synthSamples(0.85, 55, (t, d) => {
      const swell = Math.sin((Math.PI * t) / d) ** 0.9;
      const mod = 1 + 0.025 * Math.sin(2 * Math.PI * 6.5 * t);
      const f1 = 73.42 * mod;
      const d1 = Math.sin(2 * Math.PI * f1 * t) * 0.48;
      const d2 = Math.sin(2 * Math.PI * (f1 * 1.503) * t) * 0.28;
      const d3 = Math.sin(2 * Math.PI * (f1 * 3.01) * t) * 0.14;
      const pulse = 0.78 + 0.22 * Math.sin(2 * Math.PI * 9 * t);
      return (d1 + d2 + d3) * swell * pulse * 0.65;
    });
  },

  // Quick lock-on ping (0..0.13s) + heavy stamp thud (0.13s..0.42s) for ACTIVE ✓
  "radar_stamp.wav": () => {
    let phase = 0;
    return synthSamples(0.42, 66, (t, _d, rng) => {
      // Lock-on ping
      const pingEnv = t < 0.14 ? Math.exp(-t * 26) : 0;
      const ping =
        (Math.sin(2 * Math.PI * 1560 * t) * 0.55 + Math.sin(2 * Math.PI * 2340 * t) * 0.25) *
        pingEnv;

      // Stamp slam at t=0.13s
      let stamp = 0;
      if (t >= 0.13) {
        const dt = t - 0.13;
        const f = 48 + 110 * Math.exp(-dt * 52);
        phase += (2 * Math.PI * f) / SAMPLE_RATE;
        const thud = Math.sin(phase) * Math.exp(-dt * 20) * 0.85;
        const slap = (rng() * 0.45 + Math.sin(2 * Math.PI * 1040 * dt) * 0.25) * Math.exp(-dt * 95);
        stamp = thud + slap;
      }
      return (ping * 0.55 + stamp * 0.82) * 0.78;
    });
  },

  // Rapid cluster of 6 phone alert pings on Scene 06
  "spam_pings.wav": () => {
    const hits = [
      { t0: 0.0, f1: 1174.66, f2: 1567.98 },
      { t0: 0.15, f1: 1318.51, f2: 1760.0 },
      { t0: 0.29, f1: 1396.91, f2: 1864.66 },
      { t0: 0.46, f1: 1479.98, f2: 1975.53 },
      { t0: 0.65, f1: 1567.98, f2: 2093.0 },
      { t0: 0.86, f1: 1760.0, f2: 2349.32 },
    ];
    return synthSamples(1.22, 77, (t) => {
      let sum = 0;
      for (const h of hits) {
        const dt = t - h.t0;
        if (dt >= 0 && dt < 0.35) {
          const env1 = Math.exp(-dt * 22);
          const dt2 = dt - 0.045;
          const env2 = dt2 > 0 ? Math.exp(-dt2 * 18) : 0;
          sum += Math.sin(2 * Math.PI * h.f1 * dt) * env1 * 0.35;
          if (dt2 > 0) {
            sum += Math.sin(2 * Math.PI * h.f2 * dt2) * env2 * 0.3;
          }
        }
      }
      return sum * 0.72;
    });
  },

  // Crisp clock tick played 3 times on 3... 2... 1...
  "tick.wav": () => {
    return synthSamples(0.14, 88, (t, _d, rng) => {
      const clickEnv = Math.exp(-t * 115);
      const woodEnv = Math.exp(-t * 48);
      const click = (Math.sin(2 * Math.PI * 2600 * t) * 0.45 + rng() * 0.35) * clickEnv;
      const wood = Math.sin(2 * Math.PI * 820 * t) * woodEnv * 0.45;
      return (click + wood) * 0.75;
    });
  },

  // Classic short downward two-tone phone disconnect beep
  "call_end.wav": () => {
    return synthSamples(0.42, 99, (t) => {
      let sig = 0;
      if (t < 0.16) {
        const env = Math.sin((Math.PI * t) / 0.16) ** 0.35;
        sig = (Math.sin(2 * Math.PI * 523.25 * t) * 0.75 + Math.sin(2 * Math.PI * 1046.5 * t) * 0.12) * env;
      } else if (t >= 0.19 && t <= 0.39) {
        const dt = t - 0.19;
        const env = Math.sin((Math.PI * dt) / 0.2) ** 0.35;
        sig = (Math.sin(2 * Math.PI * 392.0 * dt) * 0.78 + Math.sin(2 * Math.PI * 784.0 * dt) * 0.12) * env;
      }
      return sig * 0.62;
    });
  },

  // Clean subtle lift chime on final question
  "chime.wav": () => {
    return synthSamples(0.55, 111, (t) => {
      const e1 = Math.exp(-t * 7.2);
      const dt2 = Math.max(0, t - 0.06);
      const e2 = t > 0.06 ? Math.exp(-dt2 * 6.2) : 0;
      const n1 = (Math.sin(2 * Math.PI * 880 * t) * 0.5 + Math.sin(2 * Math.PI * 1760 * t) * 0.2) * e1;
      const n2 =
        t > 0.06
          ? (Math.sin(2 * Math.PI * 1318.5 * dt2) * 0.46 + Math.sin(2 * Math.PI * 2637 * dt2) * 0.15) * e2
          : 0;
      return (n1 + n2) * 0.62;
    });
  },

  // Seamless 2.0s subtle dark pulsing bass drone across Scenes 01-06
  "fraud_drone.wav": () => {
    return synthSamples(
      2.0,
      122,
      (t) => {
        // Exact integer frequencies over 2.0s so start & end phase align seamlessly!
        const pulse = 0.62 + 0.38 * Math.sin(2 * Math.PI * 1.0 * t);
        const sub = Math.sin(2 * Math.PI * 46.0 * t) * 0.65;
        const harm = Math.sin(2 * Math.PI * 92.0 * t) * 0.22;
        const fifth = Math.sin(2 * Math.PI * 69.0 * t) * 0.16;
        return (sub + harm + fifth) * pulse * 0.65;
      },
      { loopSafe: true }
    );
  },
};

fs.mkdirSync(SFX_DIR, { recursive: true });
for (const [name, synth] of Object.entries(SFX_SPECS)) {
  const outPath = path.join(SFX_DIR, name);
  writeWav(outPath, synth());
  console.log(`Generated procedural SFX: public/sfx/${name}`);
}
