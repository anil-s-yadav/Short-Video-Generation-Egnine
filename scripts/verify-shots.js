const { execSync } = require("child_process");
const fs = require("fs");
const path = require("path");

const trailer = path.join(__dirname, "..", "public", "doom-mask", "Avengers-Doomsday-trailer.mp4");
const outDir = path.join(__dirname, "..", "tmp_shot_verify");
fs.mkdirSync(outDir, { recursive: true });

// Extract exact 1-second intervals for key windows (single fast command per window or fast -ss)
const probes = [
  // Window A: 80s..92s (Doom cathedral?)
  { name: "w80", ss: 80, dur: 12 },
  // Window B: 98s..114s (Doom mask eyes? Thor?)
  { name: "w98", ss: 98, dur: 16 },
  // Window C: 115s..125s (Cyclops X-Men)
  { name: "w115", ss: 115, dur: 10 },
  // Window D: 130s..142s (Doom blast?)
  { name: "w130", ss: 130, dur: 12 },
  // Window E: 160s..190s (Steve/Thor/Doom/Logo)
  { name: "w160", ss: 160, dur: 30 },
  // Window F: 42s..52s (Fantastic 4)
  { name: "w42", ss: 42, dur: 10 },
];

for (const p of probes) {
  execSync(
    `npx remotion ffmpeg -ss ${p.ss} -t ${p.dur} -i "${trailer}" -r 1 -vf "scale=400:-1" -q:v 6 "${path.join(outDir, p.name + "_%02d.jpg")}" -y`,
    { stdio: "ignore" }
  );
  console.log(`Done ${p.name} (start ${p.ss}s, 1fps)`);
}
