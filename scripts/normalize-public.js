#!/usr/bin/env node
/**
 * Normalizes public/ episode folders to single canonical kebab-case directories.
 * - Detects duplicate folders (e.g. "Topic Name" / "Topic_Name" alongside "topic-name")
 * - Warns if any file in src/ still references a non-kebab name before touching it
 * - Usage:
 *     node scripts/normalize-public.js           # Audit only (safe dry-run)
 *     node scripts/normalize-public.js --fix     # Rename / clean unreferenced duplicates
 */

const fs = require("node:fs");
const path = require("node:path");

const ROOT = path.resolve(__dirname, "..");
const PUBLIC_DIR = path.join(ROOT, "public");
const SRC_DIR = path.join(ROOT, "src");
const SHARED_DIRS = new Set(["bgm", "sfx"]);
const doFix = process.argv.includes("--fix");

const toKebab = (name) =>
  name
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/^-|-$/g, "");

function readAllSrcText(dir) {
  let out = "";
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      out += readAllSrcText(full);
    } else if (/\.(ts|tsx|js|jsx|json)$/.test(entry.name)) {
      out += fs.readFileSync(full, "utf8") + "\n";
    }
  }
  return out;
}

const srcText = readAllSrcText(SRC_DIR);
const dirs = fs
  .readdirSync(PUBLIC_DIR, { withFileTypes: true })
  .filter((d) => d.isDirectory() && !SHARED_DIRS.has(d.name))
  .map((d) => d.name);

const groups = new Map();
for (const d of dirs) {
  const k = toKebab(d);
  if (!groups.has(k)) groups.set(k, []);
  groups.get(k).push(d);
}

let issues = 0;
for (const [kebab, names] of groups.entries()) {
  const hasCanonical = names.includes(kebab);
  const nonCanonical = names.filter((n) => n !== kebab);
  if (nonCanonical.length === 0) continue;

  issues += nonCanonical.length;
  for (const oldName of nonCanonical) {
    const isReferenced = srcText.includes(`"${oldName}/`) || srcText.includes(`'${oldName}/`);
    if (isReferenced) {
      console.log(`[SKIP] public/${oldName} is still referenced in src/.`);
      continue;
    }

    if (!hasCanonical) {
      console.log(`[RENAME] public/${oldName} -> public/${kebab}`);
      if (doFix) {
        fs.renameSync(path.join(PUBLIC_DIR, oldName), path.join(PUBLIC_DIR, kebab));
      }
    } else {
      console.log(`[DUPLICATE] public/${oldName} duplicates public/${kebab} (unreferenced in src/)`);
      if (doFix) {
        fs.rmSync(path.join(PUBLIC_DIR, oldName), { recursive: true, force: true });
      }
    }
  }
}

if (issues === 0) {
  console.log("[OK] All public/ folders are clean kebab-case with zero duplicates.");
} else if (!doFix) {
  console.log(`\nFound ${issues} non-canonical/duplicate folder(s). Run with --fix to clean.`);
}
