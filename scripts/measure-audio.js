const { execFileSync, spawnSync } = require("child_process");
const fs = require("fs");
const path = require("path");
const { findSystemFfmpegBinaries } = require("./lib/media-tools");

const DEFAULT_MAX_PAUSE_SEC = 0.1;

function measureAudio(audioPath, { maxPauseSec = DEFAULT_MAX_PAUSE_SEC, noiseDb = -34 } = {}) {
  if (!fs.existsSync(audioPath)) {
    throw new Error(`Audio file not found: ${audioPath}`);
  }

  const rootDir = path.resolve(__dirname, "..");
  const { ffmpegBin, ffprobeBin } = findSystemFfmpegBinaries(rootDir);

  // 1. Exact duration via ffprobe
  const probeOutput = execFileSync(
    ffprobeBin,
    ["-v", "quiet", "-print_format", "json", "-show_format", audioPath],
    { encoding: "utf-8" }
  );
  const probeData = JSON.parse(probeOutput);
  const totalDuration = parseFloat(probeData.format.duration);

  // 2. Detect any pause > maxPauseSec (0.10s default) so zero dead air slips through
  const silRes = spawnSync(
    ffmpegBin,
    [
      "-i",
      audioPath,
      "-af",
      `silencedetect=noise=${noiseDb}dB:d=${(maxPauseSec + 0.005).toFixed(3)}`,
      "-f",
      "null",
      "-",
    ],
    { encoding: "utf-8" }
  );
  const silenceLogs = `${silRes.stdout || ""}\n${silRes.stderr || ""}`;

  const silenceStarts = [...silenceLogs.matchAll(/silence_start:\s*([0-9.]+)/g)].map((m) =>
    parseFloat(m[1])
  );
  const silenceEnds = [...silenceLogs.matchAll(/silence_end:\s*([0-9.]+)/g)].map((m) =>
    parseFloat(m[1])
  );

  const pauses = [];
  let savableSec = 0;
  for (let i = 0; i < silenceStarts.length; i++) {
    const start = silenceStarts[i];
    const end = silenceEnds[i] ?? totalDuration;
    const duration = end - start;
    if (duration > maxPauseSec) {
      savableSec += Math.max(0, duration - 0.08);
    }
    pauses.push({ start, end, mid: (start + end) / 2, duration });
  }

  return {
    totalDuration: Math.round(totalDuration * 100) / 100,
    tightenedDurationEstimate: Math.round(Math.max(0, totalDuration - savableSec) * 100) / 100,
    savableSec: Math.round(savableSec * 100) / 100,
    pauses,
  };
}

if (require.main === module) {
  const target = process.argv[2] || "public/fake-paneer/voiceover.mp3";
  const absPath = path.isAbsolute(target) ? target : path.join(__dirname, "..", target);

  console.log(`\n==============================================`);
  console.log(`Measuring pauses (> ${DEFAULT_MAX_PAUSE_SEC}s trim target): ${target}`);
  console.log(`==============================================\n`);

  try {
    const result = measureAudio(absPath);
    console.log(`Raw Duration:       ${result.totalDuration}s`);
    console.log(`After <=0.10s Trim: ~${result.tightenedDurationEstimate}s (saves ${result.savableSec}s dead air!)`);
    console.log(`Detected ${result.pauses.length} pauses > ${DEFAULT_MAX_PAUSE_SEC}s:`);
    result.pauses.forEach((p, idx) => {
      console.log(
        `  Pause ${idx + 1}: ${p.start.toFixed(2)}s -> ${p.end.toFixed(2)}s (${p.duration.toFixed(2)}s -> compress to 0.08s)`
      );
    });
    console.log(`\nRun \`npm run tighten:vo ${target}\` to generate tightened audio + Remotion segments!\n`);
  } catch (e) {
    console.error(`Error measuring audio:`, e.message);
  }
}

module.exports = { measureAudio, DEFAULT_MAX_PAUSE_SEC };
