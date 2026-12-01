const { execSync } = require("child_process");
const fs = require("fs");
const path = require("path");

const doomDir = path.join(__dirname, "..", "public", "doom-mask");
const tmpDir = path.join(__dirname, "..", "tmp_doom_inspect");
fs.mkdirSync(tmpDir, { recursive: true });

// Helper: write stereo float32 (-1..1) buffers to 16-bit PCM WAV then encode to MP3
function writeWavAndMp3(left, right, sampleRate, outMp3Path, name) {
  const numSamples = left.length;
  const dataSize = numSamples * 4; // 2 channels * 2 bytes
  const buf = Buffer.alloc(44 + dataSize);

  buf.write("RIFF", 0);
  buf.writeUInt32LE(36 + dataSize, 4);
  buf.write("WAVE", 8);
  buf.write("fmt ", 12);
  buf.writeUInt32LE(16, 16); // PCM
  buf.writeUInt16LE(1, 20); // PCM linear
  buf.writeUInt16LE(2, 22); // Stereo
  buf.writeUInt32LE(sampleRate, 24);
  buf.writeUInt32LE(sampleRate * 4, 28);
  buf.writeUInt16LE(4, 32);
  buf.writeUInt16LE(16, 34);
  buf.write("data", 36);
  buf.writeUInt32LE(dataSize, 40);

  // Soft limiter + float->int16 conversion
  for (let i = 0; i < numSamples; i++) {
    const l = Math.tanh(left[i]);
    const r = Math.tanh(right[i]);
    buf.writeInt16LE(Math.max(-32767, Math.min(32767, Math.round(l * 32000))), 44 + i * 4);
    buf.writeInt16LE(Math.max(-32767, Math.min(32767, Math.round(r * 32000))), 44 + i * 4 + 2);
  }

  const tmpWav = path.join(tmpDir, `${name}.wav`);
  fs.writeFileSync(tmpWav, buf);
  execSync(`npx remotion ffmpeg -i "${tmpWav}" -codec:a libmp3lame -b:a 192k "${outMp3Path}" -y`, {
    stdio: "ignore",
  });
  console.log(`Generated ${path.basename(outMp3Path)} (${(numSamples / sampleRate).toFixed(2)}s)`);
}

// Seeded PRNG for crisp reproducible metallic/paper noise
function createRng(seed = 1337) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return (s / 4294967296) * 2 - 1;
  };
}

// Simple one-pole lowpass / highpass helper
function applyBiquadLowpass(arr, sampleRate, cutoffHz, q = 0.707) {
  const out = new Float32Array(arr.length);
  const w0 = (2 * Math.PI * cutoffHz) / sampleRate;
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

// =========================================================================
// 1. SYNTHESIZE ENERGETIC DARK INVESTIGATIVE MYSTERY BGM (91s @ 132 BPM)
// =========================================================================
{
  const sr = 44100;
  const bpm = 132;
  const beatSec = 60 / bpm; // 0.454545s
  const sixteenthSec = beatSec / 4; // 0.113636s
  const totalBars = 50; // 50 * 4 * 0.4545 = 90.91s
  const totalSec = totalBars * 4 * beatSec;
  const n = Math.floor(sr * totalSec);

  const left = new Float32Array(n);
  const right = new Float32Array(n);
  const rng = createRng(42069);

  // Progression (4-bar cycle in D minor / Phrygian mystery): D2 -> Bb1 -> C2 -> A1
  const bassNotesHz = [73.42, 58.27, 65.41, 55.00];
  // Haunting mystery arp frequencies (D minor tension motif: D4, F4, A4, Bb4, A4, E4, C#5, A4)
  const arpPattern = [293.66, 349.23, 440.00, 466.16, 440.00, 329.63, 554.37, 440.00];
  const arpPatternB = [293.66, 349.23, 523.25, 466.16, 440.00, 392.00, 349.23, 329.63];

  const totalSixteenths = Math.floor(totalSec / sixteenthSec);

  // Synth buffers for filtered mixing
  const subBus = new Float32Array(n);
  const arpL = new Float32Array(n);
  const arpR = new Float32Array(n);
  const percL = new Float32Array(n);
  const percR = new Float32Array(n);

  for (let step = 0; step < totalSixteenths; step++) {
    const t0 = step * sixteenthSec;
    const i0 = Math.floor(t0 * sr);
    const bar = Math.floor(step / 16);
    const stepInBar = step % 16;
    const chordIdx = bar % 4;
    const rootHz = bassNotesHz[chordIdx];

    // A. Tight Driving Sub-Bass Ostinato (every 8th note + ghost 16th push on steps 10, 14)
    if (stepInBar % 2 === 0 || stepInBar === 11 || stepInBar === 15) {
      const accent = stepInBar === 0 ? 1.0 : stepInBar % 4 === 0 ? 0.88 : 0.65;
      const dur = Math.floor(sr * (stepInBar % 2 === 0 ? 0.19 : 0.10));
      for (let j = 0; j < dur && i0 + j < n; j++) {
        const dt = j / sr;
        const env = Math.min(1, dt / 0.006) * Math.exp(-dt * 12);
        // Fat analog saw/sine blend
        const p = dt * rootHz;
        const p2 = dt * rootHz * 2;
        const saw = 2 * ((p % 1) - 0.5);
        const sine = Math.sin(2 * Math.PI * p);
        const oct = Math.sin(2 * Math.PI * p2);
        subBus[i0 + j] += (sine * 0.65 + saw * 0.25 + oct * 0.22) * env * accent * 0.55;
      }
    }

    // B. Nolan / Hans Zimmer Clockwork Ticking Percussion (every 16th!)
    {
      const isDownbeat = stepInBar % 4 === 0;
      const isOffbeat = stepInBar % 2 === 1;
      const tickDur = Math.floor(sr * (isDownbeat ? 0.045 : 0.028));
      const pan = stepInBar % 2 === 0 ? 0.35 : 0.65;
      const amp = isDownbeat ? 0.48 : isOffbeat ? 0.20 : 0.34;
      let prevN = 0;
      for (let j = 0; j < tickDur && i0 + j < n; j++) {
        const dt = j / sr;
        const noise = rng();
        const hp = noise - prevN * 0.85; // crisp high-passed transient tick
        prevN = noise;
        const metallic = Math.sin(2 * Math.PI * (isDownbeat ? 3800 : 5400) * dt) * 0.35;
        const env = Math.exp(-dt * (isDownbeat ? 95 : 160));
        const sig = (hp * 0.75 + metallic) * env * amp;
        percL[i0 + j] += sig * (1 - pan);
        percR[i0 + j] += sig * pan;
      }
    }

    // C. Deep Cinematic Kick Pulse (beats 1 and 3, plus syncopated tension hit on step 14 every 2nd bar)
    if (stepInBar === 0 || stepInBar === 8 || (bar % 2 === 1 && stepInBar === 14)) {
      const kDur = Math.floor(sr * 0.28);
      const kAmp = stepInBar === 0 ? 0.68 : 0.52;
      let phase = 0;
      for (let j = 0; j < kDur && i0 + j < n; j++) {
        const dt = j / sr;
        const freq = 42 + 88 * Math.exp(-dt * 28);
        phase += (2 * Math.PI * freq) / sr;
        const click = Math.exp(-dt * 250) * 0.25;
        const body = Math.sin(phase) * Math.exp(-dt * 11);
        const s = (body + click) * kAmp;
        percL[i0 + j] += s * 0.7;
        percR[i0 + j] += s * 0.7;
      }
    }

    // D. Tense Mysterious Investigative Pluck Arpeggio (8th notes from bar 2 onward, high-stakes)
    if (stepInBar % 2 === 0) {
      const seq = (bar % 4 >= 2 ? arpPatternB : arpPattern);
      const freq = seq[(stepInBar / 2) % seq.length];
      // Slight pitch shift in chord bars
      const transpose = chordIdx === 1 ? 0.94387 : chordIdx === 3 ? 0.8909 : 1.0;
      const f = freq * transpose;
      const pDur = Math.floor(sr * 0.32);
      const stereoPos = ((stepInBar / 2) % 2 === 0) ? 0.32 : 0.68;
      for (let j = 0; j < pDur && i0 + j < n; j++) {
        const dt = j / sr;
        const env = Math.min(1, dt / 0.004) * Math.exp(-dt * 10.5);
        // Dark bell-pluck harmonic blend
        const sig =
          (Math.sin(2 * Math.PI * f * dt) * 0.65 +
            Math.sin(2 * Math.PI * f * 2 * dt) * Math.exp(-dt * 18) * 0.35 +
            Math.sin(2 * Math.PI * f * 0.5 * dt) * 0.22) *
          env *
          0.26;
        arpL[i0 + j] += sig * (1 - stereoPos);
        arpR[i0 + j] += sig * stereoPos;
      }
    }

    // E. Subtle Swelling Mystery Transition Noise Riser (beats before every 8th bar)
    if (bar % 8 === 7 && stepInBar === 0) {
      const rDur = Math.floor(sr * 4 * beatSec);
      let lpf = 0;
      for (let j = 0; j < rDur && i0 + j < n; j++) {
        const prog = j / rDur;
        const rawN = rng();
        const cutoffFactor = 0.02 + prog * 0.22;
        lpf += cutoffFactor * (rawN - lpf);
        const swell = Math.pow(prog, 2.5) * (1 - Math.max(0, (prog - 0.94) / 0.06)) * 0.22;
        percL[i0 + j] += lpf * swell * 0.85;
        percR[i0 + j] += lpf * swell * 0.95;
      }
    }
  }

  // Filter bass & add stereo ping-pong delay to arp
  const subFiltered = applyBiquadLowpass(subBus, sr, 240, 1.1);
  const delaySamples = Math.floor(sr * sixteenthSec * 3); // dotted 8th delay!
  for (let i = 0; i < n; i++) {
    const dIdx = i - delaySamples;
    const delayedL = dIdx >= 0 ? arpR[dIdx] * 0.42 : 0;
    const delayedR = dIdx >= 0 ? arpL[dIdx] * 0.42 : 0;
    // Slight fade in over 0.15s at very start and fade out last 0.4s
    let env = 1;
    if (i < sr * 0.12) env = i / (sr * 0.12);
    if (i > n - sr * 0.5) env = (n - i) / (sr * 0.5);
    left[i] = (subFiltered[i] + percL[i] + arpL[i] + delayedL) * env;
    right[i] = (subFiltered[i] + percR[i] + arpR[i] + delayedR) * env;
  }

  writeWavAndMp3(left, right, sr, path.join(__dirname, "..", "public", "bgm", "noir-mystery.mp3"), "noir-mystery");
}

// =========================================================================
// 2. SYNTHESIZE PUNCHY CAMERA SHUTTER SFX (0.24s)
// =========================================================================
{
  const sr = 44100;
  const n = Math.floor(sr * 0.24);
  const l = new Float32Array(n);
  const r = new Float32Array(n);
  const rng = createRng(9001);
  // Crisp double-blade mechanical DSLR shutter click at 0ms and 52ms
  for (const offsetMs of [0, 52]) {
    const idx0 = Math.floor((offsetMs / 1000) * sr);
    const burst = Math.floor(0.032 * sr);
    for (let j = 0; j < burst && idx0 + j < n; j++) {
      const dt = j / sr;
      const click = (rng() * 0.65 + Math.sin(2 * Math.PI * 2200 * dt) * 0.35 + Math.sin(2 * Math.PI * 380 * dt) * 0.3) * Math.exp(-dt * 170);
      l[idx0 + j] += click * 0.85;
      r[idx0 + j] += click * 0.82;
    }
  }
  writeWavAndMp3(l, r, sr, path.join(doomDir, "sfx-shutter.mp3"), "sfx-shutter");
}

// =========================================================================
// 3. SYNTHESIZE HEAVY STEEL PADLOCK CLANK SFX (0.75s)
// =========================================================================
{
  const sr = 44100;
  const n = Math.floor(sr * 0.75);
  const l = new Float32Array(n);
  const r = new Float32Array(n);
  const rng = createRng(777);
  // Pre-rattle at 0ms, heavy deadbolt anvil slam at 55ms, spring lock click at 180ms
  for (let i = 0; i < Math.floor(0.05 * sr); i++) {
    const dt = i / sr;
    const rattle = rng() * Math.sin(2 * Math.PI * 1950 * dt) * Math.exp(-dt * 60) * 0.25;
    l[i] += rattle; r[i] += rattle;
  }
  const slam0 = Math.floor(0.055 * sr);
  let p = 0;
  for (let j = 0; j < n - slam0; j++) {
    const dt = j / sr;
    const fSub = 40 + 130 * Math.exp(-dt * 38);
    p += (2 * Math.PI * fSub) / sr;
    const thud = Math.sin(p) * Math.exp(-dt * 12) * 0.8;
    // Inharmonic steel ring partials
    const steel =
      (Math.sin(2 * Math.PI * 520 * dt) * 0.4 +
        Math.sin(2 * Math.PI * 1185 * dt) * 0.35 +
        Math.sin(2 * Math.PI * 2410 * dt) * 0.25 +
        Math.sin(2 * Math.PI * 3920 * dt) * 0.18 +
        rng() * 0.3 * Math.exp(-dt * 90)) *
      Math.exp(-dt * 16);
    l[slam0 + j] += (thud + steel) * 0.85;
    r[slam0 + j] += (thud + steel * 0.92) * 0.85;
  }
  const click0 = Math.floor(0.18 * sr);
  for (let j = 0; j < Math.floor(0.06 * sr) && click0 + j < n; j++) {
    const dt = j / sr;
    const cl = (Math.sin(2 * Math.PI * 2900 * dt) * 0.5 + rng() * 0.4) * Math.exp(-dt * 120) * 0.65;
    l[click0 + j] += cl; r[click0 + j] += cl;
  }
  writeWavAndMp3(l, r, sr, path.join(doomDir, "sfx-lock-clank.mp3"), "sfx-lock-clank");
}

// =========================================================================
// 4. SYNTHESIZE CINEMATIC SUB-BASS BOOM (1.1s)
// =========================================================================
{
  const sr = 44100;
  const n = Math.floor(sr * 1.1);
  const l = new Float32Array(n);
  const r = new Float32Array(n);
  const rng = createRng(5150);
  let p = 0;
  for (let i = 0; i < n; i++) {
    const dt = i / sr;
    const freq = 34 + 90 * Math.exp(-dt * 18);
    p += (2 * Math.PI * freq) / sr;
    const transient = rng() * Math.exp(-dt * 90) * 0.4;
    const sub = Math.sin(p) * Math.exp(-dt * 3.8) * 0.95;
    l[i] = sub + transient;
    r[i] = sub + transient;
  }
  writeWavAndMp3(l, r, sr, path.join(doomDir, "sfx-sub-boom.mp3"), "sfx-sub-boom");
}

// Copy clean Chris Evans JPEG into public/doom-mask/chris-evans.jpg
const krishPreview = path.join(tmpDir, "krish_evans_preview.jpg");
const dstChris = path.join(doomDir, "chris-evans.jpg");
if (fs.existsSync(krishPreview)) {
  fs.copyFileSync(krishPreview, dstChris);
  console.log("Copied clean Chris Evans cutout JPEG -> public/doom-mask/chris-evans.jpg");
}
