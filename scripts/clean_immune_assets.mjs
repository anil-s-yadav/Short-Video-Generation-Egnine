#!/usr/bin/env node
/**
 * Asset cleaner for `public/immune-privilege-eyes/`.
 * Strips Google Flow hash suffixes from `.mp4` and `.png` files
 * so every canonical scene clip (01..16) matches its exact slug.
 */
import fs from "node:fs";
import path from "node:path";

const ROOT = path.resolve(process.cwd(), "public", "immune-privilege-eyes");
const FRAMES_DIR = path.join(ROOT, "frames");

const EXPECTED_SCENES = [
  "clip_01_hook_two_eyes",
  "clip_02_unscratched_eye",
  "clip_03_bodyguard_reveal",
  "clip_04_blind_immune_system",
  "clip_05_why_hide_eyes",
  "clip_06_heat_swelling_attack",
  "clip_07_hand_cut_fire",
  "clip_08_laptop_water",
  "clip_09_retina_damage",
  "clip_10_thin_wall_privilege",
  "clip_11_wall_shatters",
  "clip_12_proteins_leak",
  "clip_13_second_eye_attack",
  "clip_14_scariest_twist",
  "clip_15_30_years_sleeper",
  "clip_16_medicines_ending",
];

// Matches Flow suffixes such as:
//   clip_01_hook_two_eyes_352c519c_1080p.mp4 -> clip_01_hook_two_eyes.mp4
//   clip_01_hook_two_eyes.mp4_352c519c_1080p -> clip_01_hook_two_eyes.mp4
//   clip_02_unscratched_eye_f658fe07.png     -> clip_02_unscratched_eye.png
//   clip_02_unscratched_eye.png_f658fe07     -> clip_02_unscratched_eye.png
const VIDEO_RE = /^(clip_\d+_[a-z0-9_]+?)(?:\.mp4)?_[a-f0-9]{6,12}(?:_(?:1080p|720p))?(?:\.mp4)?$/i;
const IMAGE_RE = /^(clip_\d+_[a-z0-9_]+?)(?:\.png)?_[a-f0-9]{6,12}(?:\.png)?$/i;

const renamed = [];
const skipped = [];

function scanDir(dir) {
  if (!fs.existsSync(dir)) return;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (!entry.isFile()) continue;
    const name = entry.name;
    if (name.startsWith("unused_")) continue;

    let cleanName = null;
    if (VIDEO_RE.test(name) && name.toLowerCase().includes("mp4")) {
      cleanName = `${name.match(VIDEO_RE)[1]}.mp4`;
    } else if (IMAGE_RE.test(name) && name.toLowerCase().includes("png")) {
      cleanName = `${name.match(IMAGE_RE)[1]}.png`;
    }
    if (!cleanName) continue;

    const src = path.join(dir, name);
    const dst = path.join(ROOT, cleanName);
    if (src === dst) {
      skipped.push(name);
      continue;
    }
    if (fs.existsSync(dst)) {
      skipped.push(`${name} (target exists: ${cleanName})`);
      continue;
    }
    fs.renameSync(src, dst);
    renamed.push({ from: path.relative(ROOT, src), to: path.relative(ROOT, dst) });
  }
}

scanDir(ROOT);
scanDir(FRAMES_DIR);

const resolved = [];
const missing = [];
for (const slug of EXPECTED_SCENES) {
  const mp4 = path.join(ROOT, `${slug}.mp4`);
  const png = path.join(ROOT, `${slug}.png`);
  if (fs.existsSync(mp4)) {
    resolved.push({ slug, mediaType: "video", file: `${slug}.mp4` });
  } else if (fs.existsSync(png)) {
    resolved.push({ slug, mediaType: "image", file: `${slug}.png` });
  } else {
    missing.push(slug);
  }
}

console.log(
  JSON.stringify(
    { root: ROOT, renamedCount: renamed.length, skippedCount: skipped.length, resolvedCount: resolved.length, missing, renamed, resolved },
    null,
    2
  )
);

if (missing.length > 0) {
  process.exit(1);
}
