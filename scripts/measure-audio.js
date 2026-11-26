const { execSync } = require("child_process");
const fs = require("fs");
const path = require("path");

function measureAudio(audioPath) {
  if (!fs.existsSync(audioPath)) {
    throw new Error(`Audio file not found: ${audioPath}`);
  }

  // 1. Get exact duration via ffprobe
  const probeOutput = execSync(
    `npx remotion ffprobe -v quiet -print_format json -show_format "${audioPath}"`,
    { encoding: "utf-8" }
  );

  const probeData = JSON.parse(probeOutput);
  const totalDuration = parseFloat(probeData.format.duration);

  // 2. Detect sentence pause boundaries via silencedetect filter
  let silenceLogs = "";
  try {
    silenceLogs = execSync(
      `npx remotion ffmpeg -i "${audioPath}" -af silencedetect=noise=-28dB:d=0.25 -f null -`,
      { encoding: "utf-8", stdio: ["pipe", "pipe", "pipe"] }
    );
  } catch (err) {
    // ffmpeg writes stats to stderr
    silenceLogs = (err.stderr || "") + (err.stdout || "");
  }

  // Parse silence_start and silence_end
  const silenceStarts = [];
  const silenceEnds = [];

  const startRegex = /silence_start:\s*([0-9.]+)/g;
  const endRegex = /silence_end:\s*([0-9.]+)/g;

  let match;
  while ((match = startRegex.exec(silenceLogs)) !== null) {
    silenceStarts.push(parseFloat(match[1]));
  }
  while ((match = endRegex.exec(silenceLogs)) !== null) {
    silenceEnds.push(parseFloat(match[1]));
  }

  // Calculate speech segments (between silences)
  const pauses = [];
  for (let i = 0; i < silenceStarts.length; i++) {
    const start = silenceStarts[i];
    const end = silenceEnds[i] || start + 0.3;
    pauses.push({ start, end, mid: (start + end) / 2 });
  }

  return {
    totalDuration: Math.round(totalDuration * 100) / 100,
    pauses,
  };
}

// CLI entrypoint
if (require.main === module) {
  const target = process.argv[2] || "public/gta-pc-trap/voiceover.mp3";
  const absPath = path.isAbsolute(target) ? target : path.join(__dirname, "..", target);

  console.log(`\n==============================================`);
  console.log(`🎙️ Measuring exact sentence timings: ${target}`);
  console.log(`==============================================\n`);

  try {
    const result = measureAudio(absPath);
    console.log(`⏱️ Total Audio Duration: ${result.totalDuration}s`);
    console.log(`⏸️ Detected ${result.pauses.length} natural sentence pause points:`);
    result.pauses.forEach((p, idx) => {
      console.log(`   Pause ${idx + 1}: at ${p.mid.toFixed(2)}s (from ${p.start.toFixed(2)}s to ${p.end.toFixed(2)}s)`);
    });
    console.log(`\n✅ Ready to align scene cuts to these exact millisecond boundaries!\n`);
  } catch (e) {
    console.error(`❌ Error measuring audio:`, e.message);
  }
}

module.exports = { measureAudio };
