#!/usr/bin/env node
/**
 * Generates clean, subtle synthesized physical foley MP3 files in public/sfx/
 * for any missing entries required by src/engine/audio/sfxMap.ts.
 * Existing files in public/sfx/ are preserved untouched.
 */
const fs = require("node:fs");
const path = require("node:path");
const { execFileSync } = require("node:child_process");

const ROOT = path.resolve(__dirname, "..");
const SFX_DIR = path.join(ROOT, "public", "sfx");
const FFMPEG = path.join(
  ROOT,
  "node_modules",
  "@remotion",
  "compositor-win32-x64-msvc",
  "ffmpeg.exe"
);

const SAMPLE_RATE = 44100;

function writeWav(filePath, samples) {
  const numSamples = samples.length;
  const buffer = Buffer.alloc(44 + numSamples * 2);

  buffer.write("RIFF", 0);
  buffer.writeUInt32LE(36 + numSamples * 2, 4);
  buffer.write("WAVE", 8);
  buffer.write("fmt ", 12);
  buffer.writeUInt32LE(16, 16); // PCM
  buffer.writeUInt16LE(1, 20); // Linear PCM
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

// Deterministic PRNG for repeatable organic noise
function createRng(seed = 42) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return (s / 4294967296) * 2 - 1;
  };
}

function makeSamples(durationSec, fn) {
  const len = Math.floor(durationSec * SAMPLE_RATE);
  const arr = new Float32Array(len);
  const rng = createRng(Math.round(durationSec * 10000));
  for (let i = 0; i < len; i++) {
    const t = i / SAMPLE_RATE;
    arr[i] = fn(t, durationSec, rng, i, arr);
  }
  // Smooth micro fade-in/out to guarantee zero DC click
  const fadeSamples = Math.min(Math.floor(0.004 * SAMPLE_RATE), Math.floor(len / 4));
  for (let i = 0; i < fadeSamples; i++) {
    const g = i / fadeSamples;
    arr[i] *= g;
    arr[len - 1 - i] *= g;
  }
  return arr;
}

const GENERATORS = {
  // 1. SplitFlapCounter -> mechanical plastic/card flap snap
  "flip-click.mp3": () => {
    let lp = 0;
    return makeSamples(0.055, (t, _d, rng) => {
      const env = Math.exp(-t * 95);
      const body = Math.sin(2 * Math.PI * (650 * Math.exp(-t * 45) + 180) * t) * 0.35;
      lp = lp * 0.55 + rng() * 0.45;
      return (body + lp * 0.5) * env * 0.55;
    });
  },

  // 2. FlipCalendar3D -> soft crisp paper page turn
  "page-flip.mp3": () => {
    let prev = 0;
    let lp = 0;
    return makeSamples(0.24, (t, d, rng) => {
      const bell = Math.sin((Math.PI * t) / d);
      const env = Math.pow(bell, 0.7) * Math.exp(-Math.max(0, t - 0.08) * 10);
      const n = rng();
      const hp = n - prev * 0.85;
      prev = n;
      lp = lp * 0.6 + hp * 0.4;
      const flutter = 0.7 + 0.3 * Math.sin(2 * Math.PI * 26 * t);
      return lp * env * flutter * 0.65;
    });
  },

  // 3. ForegroundSlide -> subtle airy whoosh
  "soft-whoosh.mp3": () => {
    let lp1 = 0;
    let lp2 = 0;
    return makeSamples(0.3, (t, d, rng) => {
      const env = Math.pow(Math.sin((Math.PI * t) / d), 1.4);
      const alpha = 0.08 + 0.14 * Math.sin((Math.PI * t) / d);
      const raw = rng();
      lp1 = lp1 + alpha * (raw - lp1);
      lp2 = lp2 + alpha * 0.7 * (lp1 - lp2);
      return (lp1 - lp2) * env * 1.4 * 0.42;
    });
  },

  // 4. RubberStamp -> heavy tactile desk thud + crisp contact tap
  "stamp-thud.mp3": () => {
    return makeSamples(0.22, (t, _d, rng) => {
      const lowEnv = Math.exp(-t * 28);
      const freq = 48 + 75 * Math.exp(-t * 55);
      const thump = Math.sin(2 * Math.PI * freq * t) * lowEnv * 0.75;
      const snapEnv = Math.exp(-t * 140);
      const snap = (Math.sin(2 * Math.PI * 1150 * t) * 0.3 + rng() * 0.45) * snapEnv;
      return (thump + snap) * 0.65;
    });
  },

  // 5. PinnedCard -> crisp corkboard pushpin click
  "pin-click.mp3": () => {
    return makeSamples(0.08, (t, _d, rng) => {
      const env = Math.exp(-t * 85);
      const ping =
        Math.sin(2 * Math.PI * 2900 * t) * 0.35 +
        Math.sin(2 * Math.PI * 4400 * t) * 0.25;
      const cork = Math.sin(2 * Math.PI * 220 * t) * Math.exp(-t * 60) * 0.4;
      const transient = rng() * Math.exp(-t * 220) * 0.35;
      return (ping * env + cork + transient) * 0.48;
    });
  },

  // 6. LaserScanReveal -> subtle clean optical scan sweep
  "laser-sweep.mp3": () => {
    return makeSamples(0.6, (t, d) => {
      const norm = t / d;
      const env = Math.sin(Math.PI * norm) * 0.35;
      const f = 360 + norm * 520;
      const s1 = Math.sin(2 * Math.PI * f * t);
      const s2 = Math.sin(2 * Math.PI * (f * 1.5) * t) * 0.25;
      return (s1 + s2) * env * 0.4;
    });
  },

  // 7. IconRatioBar -> soft bubble pop
  "ui-pop.mp3": () => {
    return makeSamples(0.085, (t) => {
      const env = Math.exp(-t * 52);
      const f = 420 + 480 * (1 - Math.exp(-t * 45));
      return Math.sin(2 * Math.PI * f * t) * env * 0.45;
    });
  },

  // 8. IconRatioBar finish -> warm crystal ding
  "success-ding.mp3": () => {
    return makeSamples(0.65, (t) => {
      const e1 = Math.exp(-t * 6.5);
      const e2 = Math.exp(-t * 11);
      const tone =
        Math.sin(2 * Math.PI * 880 * t) * e1 * 0.5 +
        Math.sin(2 * Math.PI * 1318.5 * t) * e2 * 0.3 +
        Math.sin(2 * Math.PI * 1760 * t) * e2 * 0.15;
      return tone * 0.5;
    });
  },

  // 9. SocialCTA -> crisp soft keystroke tap
  "typing.mp3": () => {
    let lp = 0;
    return makeSamples(0.06, (t, _d, rng) => {
      const env = Math.exp(-t * 115);
      lp = lp * 0.45 + rng() * 0.55;
      const tick = Math.sin(2 * Math.PI * 1950 * t) * 0.3;
      return (lp * 0.55 + tick) * env * 0.45;
    });
  },

  // 10. SocialCTA -> two-note clean message pop
  "notif-pop.mp3": () => {
    return makeSamples(0.24, (t) => {
      if (t < 0.09) {
        const e = Math.exp(-t * 32);
        return Math.sin(2 * Math.PI * 587.33 * t) * e * 0.45;
      }
      const t2 = t - 0.09;
      const e2 = Math.exp(-t2 * 18);
      return Math.sin(2 * Math.PI * 880 * t2) * e2 * 0.48;
    });
  },

  // 11. SocialCTA -> crisp micro mouse click
  "mouse-click.mp3": () => {
    return makeSamples(0.055, (t, _d, rng) => {
      const e = Math.exp(-t * 130);
      const click = Math.sin(2 * Math.PI * 3200 * t) * 0.45 + rng() * 0.4;
      const release =
        t > 0.022 ? Math.sin(2 * Math.PI * 2400 * (t - 0.022)) * Math.exp(-(t - 0.022) * 140) * 0.25 : 0;
      return (click * e + release) * 0.48;
    });
  },

  // 12. SocialCTA -> bright positive chime chord
  "chime.mp3": () => {
    return makeSamples(0.7, (t) => {
      const e1 = Math.exp(-t * 5.2);
      const e2 = Math.exp(-Math.max(0, t - 0.05) * 5.5);
      const e3 = Math.exp(-Math.max(0, t - 0.1) * 6.0);
      const c5 = Math.sin(2 * Math.PI * 523.25 * t) * e1 * 0.35;
      const e5 = t > 0.05 ? Math.sin(2 * Math.PI * 659.25 * (t - 0.05)) * e2 * 0.32 : 0;
      const g5 = t > 0.1 ? Math.sin(2 * Math.PI * 783.99 * (t - 0.1)) * e3 * 0.32 : 0;
      return (c5 + e5 + g5) * 0.5;
    });
  },

  // 13. Door-lock metallic latch snap + solid wood thud
  "door-lock.mp3": () => {
    return makeSamples(0.32, (t, _d, rng) => {
      const thudEnv = Math.exp(-t * 24);
      const thud = Math.sin(2 * Math.PI * (72 * Math.exp(-t * 18) + 45) * t) * thudEnv * 0.65;
      // Metallic slide at t=0.055s
      const dt = Math.max(0, t - 0.055);
      const latchEnv = t > 0.055 ? Math.exp(-dt * 95) : 0;
      const latch =
        (Math.sin(2 * Math.PI * 1650 * dt) * 0.35 +
          Math.sin(2 * Math.PI * 2900 * dt) * 0.22 +
          rng() * 0.45) *
        latchEnv;
      // Secondary deadbolt lock click at t=0.125s
      const dt2 = Math.max(0, t - 0.125);
      const boltEnv = t > 0.125 ? Math.exp(-dt2 * 110) : 0;
      const bolt = (Math.sin(2 * Math.PI * 2200 * dt2) * 0.4 + rng() * 0.35) * boltEnv;
      return (thud + latch * 0.65 + bolt * 0.55) * 0.68;
    });
  },

  // 14. Subtle double low heartbeat thump ("lub-dub")
  "heartbeat-low.mp3": () => {
    return makeSamples(0.85, (t) => {
      const f1 = 46 + 24 * Math.exp(-t * 28);
      const b1 = Math.sin(2 * Math.PI * f1 * t) * Math.exp(-t * 14) * 0.85;
      const t2 = Math.max(0, t - 0.24);
      const f2 = 42 + 20 * Math.exp(-t2 * 30);
      const b2 = t > 0.24 ? Math.sin(2 * Math.PI * f2 * t2) * Math.exp(-t2 * 16) * 0.62 : 0;
      return (b1 + b2) * 0.72;
    });
  },

  // 15. Crisp high-voltage electric arc crackle + punch
  "electric-zap.mp3": () => {
    return makeSamples(0.38, (t, _d, rng) => {
      const thump = Math.sin(2 * Math.PI * (90 * Math.exp(-t * 22) + 45) * t) * Math.exp(-t * 18) * 0.5;
      const burst1 = Math.exp(-t * 14);
      const buzz = Math.sin(2 * Math.PI * 100 * t) * 0.3 + Math.sin(2 * Math.PI * 240 * t) * 0.25;
      const arcCrack = Math.abs(rng()) > 0.72 ? rng() * 0.95 : rng() * 0.32;
      return (thump + (buzz + arcCrack) * burst1 * 0.65) * 0.78;
    });
  },

  // 16. Crystalline glass-stress resonant ping (hook / pinhole accent)
  "glass-ping.mp3": () => {
    return makeSamples(0.42, (t, _d, rng) => {
      const atk = Math.min(1, t / 0.002);
      const body =
        Math.sin(2 * Math.PI * 2420 * t) * Math.exp(-t * 14) * 0.42 +
        Math.sin(2 * Math.PI * 3690 * t) * Math.exp(-t * 19) * 0.28 +
        Math.sin(2 * Math.PI * 5180 * t) * Math.exp(-t * 25) * 0.16;
      const tick = rng() * Math.exp(-t * 160) * 0.32;
      return (body * atk + tick) * 0.62;
    });
  },

  // 17. High-pitched pressurized cabin air suction hiss
  "air-hiss.mp3": () => {
    let prev1 = 0;
    let prev2 = 0;
    let lp = 0;
    return makeSamples(1.15, (t, d, rng) => {
      const env =
        Math.min(1, t / 0.08) *
        Math.pow(Math.max(0, Math.sin((Math.PI * t) / d)), 0.55) *
        Math.exp(-Math.max(0, t - 0.55) * 2.2);
      const r = rng();
      const hp = r - 0.88 * prev1 + 0.12 * prev2;
      prev2 = prev1;
      prev1 = r;
      lp = lp * 0.38 + hp * 0.62;
      const whistle = Math.sin(2 * Math.PI * (2950 + 480 * Math.sin(t * 9)) * t) * 0.08;
      return (lp * 0.75 + whistle) * env * 0.65;
    });
  },

  // 18. Crisp commercial aircraft cabin alert chime ("ding-dong" / warm alert ping)
  "cabin-ping.mp3": () => {
    return makeSamples(0.75, (t) => {
      const e1 = Math.min(1, t / 0.004) * Math.exp(-t * 8.5);
      const n1 =
        (Math.sin(2 * Math.PI * 987.77 * t) + Math.sin(2 * Math.PI * 1975.53 * t) * 0.18) *
        e1 *
        0.48;
      const dt2 = Math.max(0, t - 0.18);
      const e2 = t > 0.18 ? Math.min(1, dt2 / 0.004) * Math.exp(-dt2 * 7.2) : 0;
      const n2 =
        t > 0.18
          ? (Math.sin(2 * Math.PI * 783.99 * dt2) + Math.sin(2 * Math.PI * 1567.98 * dt2) * 0.16) *
            e2 *
            0.52
          : 0;
      return (n1 + n2) * 0.62;
    });
  },

  // 19. Sharp multi-transient glass fracture crack
  "glass-crack.mp3": () => {
    let prev = 0;
    return makeSamples(0.55, (t, _d, rng) => {
      const hitTimes = [0.0, 0.018, 0.044, 0.082, 0.135];
      let impulse = 0;
      for (let i = 0; i < hitTimes.length; i++) {
        const dt = t - hitTimes[i];
        if (dt >= 0) {
          const scale = 1 - i * 0.16;
          impulse += Math.exp(-dt * (95 + i * 25)) * scale;
        }
      }
      const r = rng();
      const bright = r - prev * 0.9;
      prev = r;
      const shard =
        (Math.sin(2 * Math.PI * 3200 * t) * 0.25 +
          Math.sin(2 * Math.PI * 4850 * t) * 0.2 +
          bright * 0.85) *
        impulse;
      const punch = Math.sin(2 * Math.PI * (140 * Math.exp(-t * 35) + 65) * t) * Math.exp(-t * 32) * 0.55;
      return (shard * 0.65 + punch) * 0.78;
    });
  },

  // 20. Crisp solid-state / electronic relay power cutoff snap
  "relay-snap.mp3": () => {
    return makeSamples(0.28, (t, _d, rng) => {
      const click =
        (Math.sin(2 * Math.PI * 2650 * t) * 0.45 + Math.sin(2 * Math.PI * 4100 * t) * 0.3 + rng() * 0.55) *
        Math.exp(-t * 145);
      const drop =
        Math.sin(2 * Math.PI * (340 * Math.exp(-t * 28) + 85) * t) * Math.exp(-t * 24) * 0.62;
      const latch =
        t > 0.045
          ? (Math.sin(2 * Math.PI * 1850 * (t - 0.045)) * 0.32 + rng() * 0.25) *
            Math.exp(-(t - 0.045) * 120)
          : 0;
      return (click * 0.72 + drop + latch * 0.6) * 0.74;
    });
  },

  // 21. Taut high-voltage lithium-cell tension hum
  "volt-hum.mp3": () => {
    return makeSamples(1.35, (t, d, rng) => {
      const env =
        Math.min(1, t / 0.12) * Math.min(1, Math.max(0, (d - t) / 0.28));
      const base =
        Math.sin(2 * Math.PI * 110 * t) * 0.44 +
        Math.sin(2 * Math.PI * 220 * t) * 0.28 +
        Math.sin(2 * Math.PI * 330 * t) * 0.16;
      const tensionLfo = 0.8 + 0.2 * Math.sin(2 * Math.PI * 6.5 * t);
      const hiss = rng() * 0.04;
      return (base * tensionLfo + hiss) * env * 0.46;
    });
  },

  // 22. Warm thermal heat rumble + subtle cell overheat sizzle
  "thermal-rumble.mp3": () => {
    let lp = 0;
    let prev = 0;
    return makeSamples(1.15, (t, d, rng) => {
      const env =
        Math.min(1, t / 0.14) * Math.exp(-Math.max(0, t - 0.55) * 3.2) * Math.min(1, (d - t) / 0.12);
      const r = rng();
      lp = lp * 0.94 + r * 0.06;
      const sub = Math.sin(2 * Math.PI * (52 + 12 * Math.sin(t * 7)) * t) * 0.45;
      const hp = r - prev * 0.92;
      prev = r;
      const sizzle = hp * 0.22 * (0.65 + 0.35 * Math.sin(t * 19));
      return (lp * 1.4 + sub + sizzle) * env * 0.58;
    });
  },
};

fs.mkdirSync(SFX_DIR, { recursive: true });

if (!fs.existsSync(FFMPEG)) {
  console.error(`FFmpeg not found at: ${FFMPEG}`);
  process.exit(1);
}

let created = 0;
let skipped = 0;

for (const [filename, synthesize] of Object.entries(GENERATORS)) {
  const targetMp3 = path.join(SFX_DIR, filename);
  if (fs.existsSync(targetMp3)) {
    skipped++;
    continue;
  }
  const tmpWav = path.join(SFX_DIR, filename.replace(/\.mp3$/i, ".tmp.wav"));
  const samples = synthesize();
  writeWav(tmpWav, samples);
  execFileSync(
    FFMPEG,
    ["-y", "-loglevel", "error", "-i", tmpWav, "-codec:a", "libmp3lame", "-qscale:a", "4", targetMp3],
    { stdio: "inherit" }
  );
  fs.unlinkSync(tmpWav);
  console.log(`Generated placeholder SFX: public/sfx/${filename}`);
  created++;
}

console.log(`SFX check complete: ${created} generated, ${skipped} existing preserved.`);
