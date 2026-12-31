#!/usr/bin/env node
/**
 * Auto Speech-Beat & Word-Level Caption Generator
 *
 * Measures exact RMS speech bursts from any voiceover MP3/WAV (using Remotion's
 * bundled FFmpeg) and aligns word-level English captions to exact frame timings.
 *
 * Modes:
 *   1. Automatic speech-burst skeleton (zero API keys needed):
 *      npm run transcribe public/doom-mask/voiceover.mp3
 *   2. Script-aligned exact word timings:
 *      node scripts/transcribe-captions.js public/my-ep/voiceover.mp3 --script=script.txt --fps=30
 *   3. Gemini Audio Transcription + Translation (if GEMINI_API_KEY env var is set):
 *      node scripts/transcribe-captions.js public/my-ep/voiceover.mp3 --gemini
 */

const fs = require("node:fs");
const path = require("node:path");
const { execSync } = require("node:child_process");

const ROOT = path.resolve(__dirname, "..");

function parseArgs() {
  const argv = process.argv.slice(2);
  const audioArg = argv.find((a) => !a.startsWith("--"));
  const getVal = (prefix, fallback = null) => {
    const found = argv.find((a) => a.startsWith(prefix));
    return found ? found.slice(prefix.length) : fallback;
  };
  return {
    audioInput: audioArg || "public/doom-mask/voiceover.mp3",
    fps: Number(getVal("--fps=", "30")),
    playbackRate: Number(getVal("--rate=", "1.2")),
    scriptPath: getVal("--script=", null),
    outPath: getVal("--out=", null),
    useGemini: argv.includes("--gemini"),
  };
}

function getDuration(absAudio) {
  const raw = execSync(
    `npx remotion ffprobe -v quiet -print_format json -show_format "${absAudio}"`,
    { cwd: ROOT, encoding: "utf8" }
  );
  return parseFloat(JSON.parse(raw).format.duration);
}

/**
 * Decodes audio to 8kHz mono PCM WAV and splits active speech bursts
 * using adaptive 25ms RMS windows.
 */
function detectSpeechSegments(absAudio) {
  const tmpWav = path.join(ROOT, "tmp_transcribe_8k.wav");
  try {
    execSync(
      `npx remotion ffmpeg -y -i "${absAudio}" -ac 1 -ar 8000 -f wav -acodec pcm_s16le "${tmpWav}"`,
      { cwd: ROOT, stdio: ["pipe", "pipe", "pipe"] }
    );
    const buf = fs.readFileSync(tmpWav);
    // Find 'data' chunk offset safely
    let offset = 12;
    while (offset < buf.length - 8) {
      const id = buf.toString("ascii", offset, offset + 4);
      const size = buf.readUInt32LE(offset + 4);
      if (id === "data") {
        offset += 8;
        break;
      }
      offset += 8 + size;
    }

    const samplesPerWin = 200; // 25ms at 8000Hz
    const totalSamples = Math.floor((buf.length - offset) / 2);
    const rmsList = [];

    for (let i = 0; i + samplesPerWin <= totalSamples; i += samplesPerWin) {
      let sumSq = 0;
      for (let j = 0; j < samplesPerWin; j++) {
        const s = buf.readInt16LE(offset + (i + j) * 2) / 32768;
        sumSq += s * s;
      }
      rmsList.push(Math.sqrt(sumSq / samplesPerWin));
    }

    // Group active speech regions (RMS > 0.018, merge pauses < 180ms)
    const winSec = samplesPerWin / 8000;
    const segments = [];
    let activeStart = null;
    let silenceCount = 0;
    const minPauseWindows = Math.round(0.18 / winSec);

    for (let w = 0; w < rmsList.length; w++) {
      const loud = rmsList[w] > 0.018;
      if (loud) {
        if (activeStart === null) activeStart = w * winSec;
        silenceCount = 0;
      } else if (activeStart !== null) {
        silenceCount++;
        if (silenceCount >= minPauseWindows) {
          const end = (w - silenceCount + 1) * winSec;
          if (end - activeStart >= 0.2) {
            segments.push({ startSec: activeStart, endSec: end });
          }
          activeStart = null;
          silenceCount = 0;
        }
      }
    }
    if (activeStart !== null) {
      const end = rmsList.length * winSec;
      if (end - activeStart >= 0.2) {
        segments.push({ startSec: activeStart, endSec: end });
      }
    }
    return segments;
  } finally {
    if (fs.existsSync(tmpWav)) fs.rmSync(tmpWav, { force: true });
  }
}

async function transcribeWithGemini(absAudio, durationSec, fps, playbackRate = 1.2) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("--gemini requested, but GEMINI_API_KEY env var is not set.");
  }
  const base64Audio = fs.readFileSync(absAudio).toString("base64");
  const prompt = `Listen to this ${durationSec.toFixed(2)}s voiceover audio. Transcribe and translate it into punchy uppercase English YouTube Shorts caption phrases (2 to 4 words each) with exact startSec and endSec timestamps for every phrase and each word. Return ONLY valid JSON array: [{"startSec":0.2,"endSec":2.1,"words":[{"text":"WORD","startSec":0.2,"endSec":0.7}]}].`;

  const resp = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [
          {
            parts: [
              { text: prompt },
              { inline_data: { mime_type: "audio/mpeg", data: base64Audio } },
            ],
          },
        ],
        generationConfig: { responseMimeType: "application/json" },
      }),
    }
  );
  if (!resp.ok) {
    throw new Error(`Gemini API HTTP ${resp.status}: ${await resp.text()}`);
  }
  const data = await resp.json();
  const text = data.candidates?.[0]?.content?.parts?.[0]?.text || "[]";
  const parsed = JSON.parse(text);
  return parsed.map((p) => ({
    startFrame: Math.round((p.startSec / playbackRate) * fps),
    endFrame: Math.round((p.endSec / playbackRate) * fps),
    words: (p.words || []).map((w) => ({
      text: String(w.text).toUpperCase(),
      startFrame: Math.round((w.startSec / playbackRate) * fps),
      endFrame: Math.round((w.endSec / playbackRate) * fps),
    })),
  }));
}

function buildPhrasesFromSegments(segments, fps, scriptText, playbackRate = 1.2) {
  const lines = scriptText
    ? scriptText
        .split(/\r?\n/)
        .map((l) => l.trim())
        .filter(Boolean)
    : [];

  return segments.map((seg, idx) => {
    const startSec = seg.startSec / playbackRate;
    const endSec = seg.endSec / playbackRate;
    const startFrame = Math.round(startSec * fps);
    const endFrame = Math.round(endSec * fps);
    const text = (lines[idx] || `PHRASE ${idx + 1}`).toUpperCase();
    const rawWords = text.split(/\s+/).filter(Boolean);
    const span = Math.max(rawWords.length, endFrame - startFrame);
    const step = span / Math.max(1, rawWords.length);

    return {
      startFrame,
      endFrame,
      startSec: Number(startSec.toFixed(2)),
      endSec: Number(endSec.toFixed(2)),
      words: rawWords.map((w, wi) => ({
        text: w,
        startFrame: Math.round(startFrame + wi * step),
        endFrame: Math.round(startFrame + (wi + 1) * step),
      })),
    };
  });
}

(async () => {
  const opts = parseArgs();
  const absAudio = path.isAbsolute(opts.audioInput)
    ? opts.audioInput
    : path.join(ROOT, opts.audioInput);

  if (!fs.existsSync(absAudio)) {
    console.error(`Audio file not found: ${absAudio}`);
    process.exit(1);
  }

  const durationSec = getDuration(absAudio);
  const spedDurationSec = durationSec / opts.playbackRate;
  const totalFrames = Math.ceil(spedDurationSec * opts.fps) + Math.round(0.5 * opts.fps);
  const segments = detectSpeechSegments(absAudio);

  let phrases;
  if (opts.useGemini) {
    console.log("Calling Gemini 2.5 Flash for word-level timestamps...");
    phrases = await transcribeWithGemini(absAudio, durationSec, opts.fps, opts.playbackRate);
  } else {
    const scriptText = opts.scriptPath
      ? fs.readFileSync(path.resolve(ROOT, opts.scriptPath), "utf8")
      : "";
    phrases = buildPhrasesFromSegments(segments, opts.fps, scriptText, opts.playbackRate);
  }

  const defaultOut = path.join(path.dirname(absAudio), "captions.generated.json");
  const absOut = opts.outPath ? path.resolve(ROOT, opts.outPath) : defaultOut;
  const payload = {
    sourceAudio: path.relative(ROOT, absAudio).replace(/\\/g, "/"),
    fps: opts.fps,
    playbackRate: opts.playbackRate,
    rawDurationSec: Number(durationSec.toFixed(3)),
    durationSec: Number(spedDurationSec.toFixed(3)),
    recommendedTotalFrames: totalFrames,
    phraseCount: phrases.length,
    phrases,
  };

  fs.writeFileSync(absOut, JSON.stringify(payload, null, 2));
  console.log(`\nAudio: ${payload.sourceAudio}`);
  console.log(
    `Duration @ ${opts.playbackRate}x: ${payload.durationSec}s (raw ${payload.rawDurationSec}s -> ${totalFrames} frames @ ${opts.fps}fps)`
  );
  console.log(`Detected speech phrases: ${phrases.length}`);
  console.log(`Wrote: ${absOut}`);
})();
