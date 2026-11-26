const { spawnSync, execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const lastGtaDir = path.join(__dirname, '..', 'public', 'last-gta');
const framesDir = path.join(lastGtaDir, 'frames');
if (!fs.existsSync(framesDir)) {
  fs.mkdirSync(framesDir, { recursive: true });
}

// 1. Audio Analysis
console.log('=== 1. AUDIO ANALYSIS: voiceover.mp3 ===');
const voiceoverPath = path.join(lastGtaDir, 'voiceover.mp3');
const audioProbe = JSON.parse(
  execSync(`npx remotion ffprobe -v quiet -print_format json -show_format "${voiceoverPath}"`, { encoding: 'utf-8' })
);
const totalAudioSec = parseFloat(audioProbe.format.duration);
console.log('Total Duration:', totalAudioSec, 'seconds (~' + Math.round(totalAudioSec * 30) + ' frames @ 30fps)');

// Run silencedetect with spawnSync to capture stderr
const ffmpegRes = spawnSync('npx', ['remotion', 'ffmpeg', '-i', voiceoverPath, '-af', 'silencedetect=noise=-20dB:d=0.2', '-f', 'null', '-'], {
  encoding: 'utf-8',
  shell: true
});

const silenceLogs = (ffmpegRes.stderr || '') + (ffmpegRes.stdout || '');

const silences = [];
const startRegex = /silence_start:\s*([0-9.]+)/g;
const endRegex = /silence_end:\s*([0-9.]+)/g;
const starts = [];
const ends = [];
let mStart, mEnd;
while ((mStart = startRegex.exec(silenceLogs)) !== null) {
  starts.push(parseFloat(mStart[1]));
}
while ((mEnd = endRegex.exec(silenceLogs)) !== null) {
  ends.push(parseFloat(mEnd[1]));
}
for (let i = 0; i < starts.length; i++) {
  silences.push({
    start: starts[i],
    end: ends[i] || starts[i] + 0.3,
    mid: (starts[i] + (ends[i] || starts[i] + 0.3)) / 2
  });
}
console.log('Silences detected count:', silences.length);
silences.forEach((s, idx) => {
  console.log(`[Silence ${idx + 1}] ${s.start.toFixed(2)}s -> ${s.end.toFixed(2)}s (pause duration: ${(s.end - s.start).toFixed(2)}s, mid: ${s.mid.toFixed(2)}s)`);
});

// 2. Video Clips Analysis & Frame Extraction
console.log('\n=== 2. VIDEO B-ROLL ANALYSIS ===');
const files = fs.readdirSync(lastGtaDir);
const mp4Files = files.filter(f => f.endsWith('.mp4'));

const clipReport = [];

for (const file of mp4Files) {
  const filePath = path.join(lastGtaDir, file);
  const probe = JSON.parse(
    execSync(`npx remotion ffprobe -v quiet -print_format json -show_format -show_streams "${filePath}"`, { encoding: 'utf-8' })
  );
  const videoStream = probe.streams.find(s => s.codec_type === 'video');
  const duration = parseFloat(probe.format.duration);
  const width = videoStream.width;
  const height = videoStream.height;
  const fps = Math.round(eval(videoStream.r_frame_rate) || 30);

  const clipShortName = file.length > 30 ? file.substring(0, 25) + '...' + path.extname(file) : file;
  console.log(`\nClip: ${clipShortName} (${file})`);
  console.log(`  Duration: ${duration.toFixed(2)}s (${Math.round(duration * fps)} frames @ ${fps} fps)`);
  console.log(`  Resolution: ${width}x${height} (${width < height ? 'Vertical 9:16' : 'Horizontal 16:9'})`);

  const slug = file.replace(/[^a-zA-Z0-9]/g, '_').substring(0, 15);
  // Extract keyframes every 1.5 seconds using -ss
  const sampleTimes = [];
  for (let t = 0.5; t < duration; t += 1.5) {
    sampleTimes.push(t);
  }

  console.log(`  Sampling ${sampleTimes.length} frames...`);
  for (let i = 0; i < sampleTimes.length; i++) {
    const t = sampleTimes[i];
    const frameName = `${slug}_t${t.toFixed(1).replace('.', '_')}s.jpg`;
    const framePath = path.join(framesDir, frameName);
    execSync(`npx remotion ffmpeg -ss ${t} -i "${filePath}" -frames:v 1 -q:v 3 "${framePath}" -y`, { stdio: 'ignore' });
  }

  clipReport.push({
    file,
    shortName: clipShortName,
    slug,
    duration,
    width,
    height,
    fps,
    sampleCount: sampleTimes.length
  });
}

fs.writeFileSync(path.join(lastGtaDir, 'clip-report.json'), JSON.stringify({ totalAudioSec, silences, clipReport }, null, 2));
console.log('\n=== Analysis and Frame Sampling Completed Successfully! ===');
