#!/usr/bin/env node
/**
 * Render a single scene range cleanly using the already-built persistent Remotion bundle
 * from `.remotion-tmp/bundle-cache/app/` (with zero full public/ copy).
 *
 * Usage:
 *   node scripts/render_single_part.mjs immune-privilege-eyes 1
 *   node scripts/render_single_part.mjs immune-privilege-eyes 2
 */
import fs from "node:fs";
import path from "node:path";
import { selectComposition, renderMedia } from "@remotion/renderer";

const slug = process.argv[2];
const sceneIdx = Number(process.argv[3]);
if (!slug || !Number.isFinite(sceneIdx) || sceneIdx < 1) {
  console.error("Usage: node scripts/render_single_part.mjs <slug> <sceneIndex>");
  process.exit(1);
}

const root = process.cwd();
const cfgPath = path.join(root, "src", "scenes", slug, "episode.config.json");
const cfg = JSON.parse(fs.readFileSync(cfgPath, "utf8"));
const scene = cfg.scenes.find((s) => Number(s.id) === sceneIdx);
if (!scene) {
  console.error(`Scene ${sceneIdx} not found in ${cfgPath}`);
  process.exit(1);
}

const bundleDir = path.join(root, ".remotion-tmp", "bundle-cache", "app");
if (!fs.existsSync(bundleDir)) {
  console.error(`Bundle cache not found at ${bundleDir}. Run smart-render.js --qa-only first.`);
  process.exit(1);
}

// Re-sync staged public symlink dirs (fast junction check) if needed
const bundlePub = path.join(bundleDir, "public");
const ensureLink = (src, dst) => {
  if (!fs.existsSync(src) || fs.existsSync(dst)) return;
  fs.symlinkSync(src, dst, "junction");
};
if (fs.existsSync(bundlePub)) {
  ensureLink(path.join(root, "public", slug), path.join(bundlePub, slug));
  ensureLink(path.join(root, "public", "assets"), path.join(bundlePub, "assets"));
}

const outDir = path.join(root, "out", "parts", slug);
fs.mkdirSync(outDir, { recursive: true });
const outFile = path.join(outDir, `clip_${String(sceneIdx).padStart(2, "0")}.mp4`);

const comp = await selectComposition({
  serveUrl: bundleDir,
  id: cfg.compositionId,
  chromiumOptions: { gl: "angle" },
});

console.log(`[SINGLE PART] Rendering ${cfg.compositionId} scene ${sceneIdx} (f${scene.start}..${scene.end}) -> ${outFile}`);
const t0 = Date.now();
await renderMedia({
  composition: comp,
  serveUrl: bundleDir,
  codec: "h264",
  pixelFormat: "yuv420p",
  crf: 18,
  outputLocation: outFile,
  frameRange: [scene.start, scene.end],
  concurrency: 3,
  chromiumOptions: { gl: "angle" },
  overwrite: true,
  onProgress: ({ progress }) => {
    if (Math.round(progress * 100) % 25 === 0) {
      process.stdout.write(`\r  progress: ${Math.round(progress * 100)}%`);
    }
  },
});
console.log(`\n[DONE] ${outFile} in ${((Date.now() - t0) / 1000).toFixed(1)}s`);
