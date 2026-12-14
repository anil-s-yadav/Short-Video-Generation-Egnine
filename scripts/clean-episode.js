#!/usr/bin/env node
/**
 * Clean episode render caches & split parts to reclaim SSD space safely
 * without deleting final rendered `out/*.mp4` or `out/*.png` deliverables.
 *
 * Usage:
 *   npm run clean:episode <slug>             # Clean .render-cache/<slug>-* & out/parts/<slug>
 *   npm run clean:episode <slug> -- --raw    # Also remove raw-assets/<slug>/
 *   npm run clean:episode -- --all-caches    # Clean ALL .render-cache/, out/parts/, & out/qa/
 */
const fs = require("node:fs");
const path = require("node:path");

const ROOT = path.resolve(__dirname, "..");
const args = process.argv.slice(2);
const slug = args.find((a) => !a.startsWith("--"));
const allCaches = args.includes("--all-caches");
const includeRaw = args.includes("--raw");

if (!slug && !allCaches) {
  console.error("Usage: npm run clean:episode <slug> [--raw] | npm run clean:episode -- --all-caches");
  process.exit(1);
}

function dirSizeBytes(dir) {
  if (!fs.existsSync(dir)) return 0;
  let total = 0;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, entry.name);
    if (entry.isDirectory()) total += dirSizeBytes(p);
    else total += fs.statSync(p).size;
  }
  return total;
}

function removeTarget(targetPath, label) {
  if (!fs.existsSync(targetPath)) return 0;
  const bytes = dirSizeBytes(targetPath);
  fs.rmSync(targetPath, { recursive: true, force: true });
  console.log(`[CLEANED] ${label} (${(bytes / (1024 * 1024)).toFixed(1)} MB)`);
  return bytes;
}

let freed = 0;
const cacheRoot = path.join(ROOT, ".render-cache");
const partsRoot = path.join(ROOT, "out", "parts");

if (allCaches) {
  freed += removeTarget(cacheRoot, ".render-cache/");
  freed += removeTarget(partsRoot, "out/parts/");
  freed += removeTarget(path.join(ROOT, "out", "qa"), "out/qa/");
} else if (slug) {
  if (fs.existsSync(cacheRoot)) {
    for (const d of fs.readdirSync(cacheRoot)) {
      if (d === slug || d.startsWith(`${slug}-`)) {
        freed += removeTarget(path.join(cacheRoot, d), `.render-cache/${d}`);
      }
    }
  }
  freed += removeTarget(path.join(partsRoot, slug), `out/parts/${slug}`);
  if (includeRaw) {
    freed += removeTarget(path.join(ROOT, "raw-assets", slug), `raw-assets/${slug}`);
  }
}

console.log(`[DONE] Freed ${(freed / (1024 * 1024)).toFixed(1)} MB total.`);
