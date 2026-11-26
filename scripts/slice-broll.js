#!/usr/bin/env node
/**
 * Fast Pre-Sliced B-Roll Proxy Generator
 *
 * Extracts short, muted, keyframe-dense (-g 15) 1080p-width proxy MP4 clips from
 * large raw trailers/footage so Remotion's <OffthreadVideo> seeks instantaneously
 * without decoding long-GOP 2-4 minute source files on every frame.
 *
 * Usage:
 *   npm run slice:broll public/doom-mask/broll-manifest.json
 *   node scripts/slice-broll.js public/doom-mask/Avengers-Doomsday-trailer.mp4 85.2 3.5 public/doom-mask/clips/doom-cathedral.mp4
 */

const fs = require("node:fs");
const path = require("node:path");
const { execSync } = require("node:child_process");

const ROOT = path.resolve(__dirname, "..");

function sliceClip({ src, startSec, durationSec, out, scaleWidth = 1080 }) {
  const absSrc = path.isAbsolute(src) ? src : path.join(ROOT, src);
  const absOut = path.isAbsolute(out) ? out : path.join(ROOT, out);

  if (!fs.existsSync(absSrc)) {
    throw new Error(`Source B-roll video not found: ${absSrc}`);
  }
  fs.mkdirSync(path.dirname(absOut), { recursive: true });

  const cmd = [
    "npx remotion ffmpeg -y",
    `-ss ${startSec}`,
    `-t ${durationSec}`,
    `-i "${absSrc}"`,
    `-an`,
    `-vf "scale=${scaleWidth}:-2"`,
    `-c:v libx264 -preset veryfast -crf 18 -g 15 -keyint_min 15 -pix_fmt yuv420p`,
    `"${absOut}"`,
  ].join(" ");

  console.log(`\n[SLICE] ${path.relative(ROOT, absOut)} (${startSec}s + ${durationSec}s)...`);
  execSync(cmd, { cwd: ROOT, stdio: "inherit" });
}

const args = process.argv.slice(2);
if (args.length === 0) {
  console.log("Usage:");
  console.log("  node scripts/slice-broll.js <manifest.json>");
  console.log("  node scripts/slice-broll.js <input.mp4> <startSec> <durationSec> <out.mp4>");
  process.exit(1);
}

if (args.length === 1 && args[0].endsWith(".json")) {
  const manifestPath = path.resolve(ROOT, args[0]);
  const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
  const baseSrc = manifest.source;
  const outDir = manifest.outputDir || path.join(path.dirname(args[0]), "clips");

  for (const clip of manifest.clips || []) {
    sliceClip({
      src: clip.source || baseSrc,
      startSec: clip.startSec,
      durationSec: clip.durationSec,
      out: path.join(outDir, clip.filename),
      scaleWidth: clip.scaleWidth || 1080,
    });
  }
  console.log(`\n[DONE] Sliced ${(manifest.clips || []).length} fast-seek proxy clips to ${outDir}`);
} else if (args.length >= 4) {
  sliceClip({
    src: args[0],
    startSec: Number(args[1]),
    durationSec: Number(args[2]),
    out: args[3],
  });
} else {
  console.error("Invalid arguments. Pass a .json manifest or <input> <startSec> <durationSec> <out>.");
  process.exit(1);
}
