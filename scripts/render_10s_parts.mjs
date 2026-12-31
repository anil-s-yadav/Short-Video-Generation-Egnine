#!/usr/bin/env node
/**
 * Render an episode in clean ~10-second playable clips using the persistent
 * Remotion bundle cache (`.remotion-tmp/bundle-cache/app/`).
 *
 * Usage:
 *   node scripts/render_10s_parts.mjs immune-privilege-eyes            # renders all 10s parts
 *   node scripts/render_10s_parts.mjs immune-privilege-eyes 3          # re-renders ONLY part 3
 *   node scripts/render_10s_parts.mjs immune-privilege-eyes 2 5        # re-renders parts 2 and 5
 *   node scripts/render_10s_parts.mjs immune-privilege-eyes --merge    # stitches all parts -> final mp4
 */
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { selectComposition, renderMedia } from "@remotion/renderer";

const args = process.argv.slice(2);
const slug = args[0];
const doMerge = args.includes("--merge");
const onlyParts = new Set(args.slice(1).filter((a) => /^\d+$/.test(a)).map(Number));

if (!slug) {
  console.error("Usage: node scripts/render_10s_parts.mjs <slug> [partNum...] [--merge]");
  process.exit(1);
}

const root = process.cwd();
const cfgPath = path.join(root, "src", "scenes", slug, "episode.config.json");
const cfg = JSON.parse(fs.readFileSync(cfgPath, "utf8"));
const fps = cfg.fps || 30;
const totalFrames = cfg.totalFrames;
const chunkFrames = 10 * fps; // 300 frames = 10s

const parts = [];
for (let start = 0, idx = 1; start < totalFrames; start += chunkFrames, idx++) {
  const end = Math.min(totalFrames - 1, start + chunkFrames - 1);
  const s0 = String(Math.floor(start / fps)).padStart(2, "0");
  const s1 = String(Math.ceil((end + 1) / fps)).padStart(2, "0");
  parts.push({
    num: idx,
    start,
    end,
    frames: end - start + 1,
    file: `part_${String(idx).padStart(2, "0")}_${s0}-${s1}s.mp4`,
  });
}

const outDir = path.join(root, "out", "parts", slug);
fs.mkdirSync(outDir, { recursive: true });

if (doMerge) {
  const ffmpegPath = execFileSync("python", ["-c", "import imageio_ffmpeg; print(imageio_ffmpeg.get_ffmpeg_exe())"])
    .toString()
    .trim();
  const listPath = path.join(outDir, "concat_10s.txt");
  const lines = parts.map((p) => {
    const fp = path.join(outDir, p.file);
    if (!fs.existsSync(fp)) throw new Error(`Missing part file: ${fp}`);
    return `file '${fp.replace(/\\/g, "/").replace(/'/g, "'\\''")}'`;
  });
  fs.writeFileSync(listPath, lines.join("\n"), "utf8");
  const finalOut = path.join(root, "out", cfg.outFile || `${slug}-final.mp4`);
  execFileSync(
    ffmpegPath,
    [
      "-y", "-f", "concat", "-safe", "0", "-i", listPath,
      "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart",
      finalOut,
    ],
    { stdio: "inherit" }
  );
  console.log(`[MERGED] ${finalOut}`);
  process.exit(0);
}

const bundleDir = path.join(root, ".remotion-tmp", "bundle-cache", "app");
if (!fs.existsSync(bundleDir)) {
  console.error(`Bundle cache not found at ${bundleDir}. Run smart-render.js --qa-only first.`);
  process.exit(1);
}
const bundlePub = path.join(bundleDir, "public");
const ensureLink = (src, dst) => {
  if (!fs.existsSync(src) || fs.existsSync(dst)) return;
  fs.symlinkSync(src, dst, "junction");
};
if (fs.existsSync(bundlePub)) {
  ensureLink(path.join(root, "public", slug), path.join(bundlePub, slug));
  ensureLink(path.join(root, "public", "assets"), path.join(bundlePub, "assets"));
}

const comp = await selectComposition({
  serveUrl: bundleDir,
  id: cfg.compositionId,
  chromiumOptions: { gl: "angle" },
});

const targets = onlyParts.size > 0 ? parts.filter((p) => onlyParts.has(p.num)) : parts;
console.log(`[10s PARTS] ${cfg.compositionId} -> ${targets.length}/${parts.length} clips (total ${totalFrames}f / ${(totalFrames / fps).toFixed(2)}s)`);

for (const p of targets) {
  const outFile = path.join(outDir, p.file);
  const t0 = Date.now();
  console.log(`\n[RENDER] Part ${p.num}/${parts.length}: ${p.file} (f${p.start}..${p.end}, ${p.frames}f)`);
  await renderMedia({
    composition: comp,
    serveUrl: bundleDir,
    codec: "h264",
    pixelFormat: "yuv420p",
    crf: 18,
    outputLocation: outFile,
    frameRange: [p.start, p.end],
    concurrency: 3,
    chromiumOptions: { gl: "angle" },
    overwrite: true,
    onProgress: ({ progress }) => {
      const pct = Math.round(progress * 100);
      if (pct % 25 === 0) process.stdout.write(`\r  ${p.file}: ${pct}%   `);
    },
  });
  console.log(`\n  [OK] ${p.file} in ${((Date.now() - t0) / 1000).toFixed(1)}s`);
}

console.log("\n[ALL DONE]", targets.map((p) => path.join(outDir, p.file)));
