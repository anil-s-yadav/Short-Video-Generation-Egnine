#!/usr/bin/env node
/**
 * Reusable Flow Download Filename Cleaner (`scripts/clean_flow_names.mjs`).
 * Strips `_<alphanumeric-hash>_1080p` / `_720p` (with or without trailing `.mp4`)
 * so every Flow export ends cleanly in a single `.mp4` extension.
 * Safely skips already-clean files and never overwrites an existing target file.
 *
 * Usage:
 *   node scripts/clean_flow_names.mjs <targetDir> [--dest=<outputDir>] [--dry-run]
 */
import fs from "node:fs";
import path from "node:path";

const args = process.argv.slice(2);
const targetArg = args.find((a) => !a.startsWith("--"));
const destArg = args.find((a) => a.startsWith("--dest="))?.slice(7);
const dryRun = args.includes("--dry-run");

if (!targetArg) {
  console.error("Usage: node scripts/clean_flow_names.mjs <dir> [--dest=<dir>] [--dry-run]");
  process.exit(1);
}

const targetDir = path.resolve(targetArg);
const destDir = destArg ? path.resolve(destArg) : targetDir;

if (!fs.existsSync(targetDir)) {
  console.error(`Directory not found: ${targetDir}`);
  process.exit(1);
}
if (!dryRun) fs.mkdirSync(destDir, { recursive: true });

// Matches:
//   clip_01a_wolves_breach.mp4_0eb7a1bb_1080p.mp4 -> clip_01a_wolves_breach.mp4
//   clip_01a_wolves_breach.mp4_0eb7a1bb_1080p     -> clip_01a_wolves_breach.mp4
//   clip_01a_wolves_breach_0eb7a1bb_1080p.mp4     -> clip_01a_wolves_breach.mp4
//   01_name.mp4_abcd1234_720p.mp4                 -> 01_name.mp4
const FLOW_RE = /^(.+?)(?:\.mp4)?_[a-zA-Z0-9]{6,12}_(?:1080p|720p)(?:\.mp4)?$/i;

const renamed = [];
const skipped = [];

for (const entry of fs.readdirSync(targetDir, { withFileTypes: true })) {
  if (!entry.isFile()) continue;
  const oldName = entry.name;
  const m = oldName.match(FLOW_RE);
  if (!m) {
    if (oldName.toLowerCase().endsWith(".mp4")) {
      skipped.push({ file: oldName, reason: "already clean" });
    }
    continue;
  }

  const cleanName = `${m[1]}.mp4`;
  const srcPath = path.join(targetDir, oldName);
  const dstPath = path.join(destDir, cleanName);

  if (srcPath === dstPath) {
    skipped.push({ file: oldName, reason: "already clean" });
    continue;
  }
  if (fs.existsSync(dstPath)) {
    skipped.push({ file: oldName, reason: `target exists (${cleanName})` });
    continue;
  }

  if (!dryRun) {
    fs.renameSync(srcPath, dstPath);
  }
  renamed.push({ from: oldName, to: cleanName });
}

console.log(JSON.stringify({ targetDir, destDir, dryRun, renamedCount: renamed.length, skippedCount: skipped.length, renamed, skipped }, null, 2));
