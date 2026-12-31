#!/usr/bin/env node
/**
 * Code-Enforced Final Render Approval Gate.
 *
 * Verifies:
 *   1. `public/<video-name>/scene_status.json` exists and has scenes
 *   2. Every scene (`00_hook` through `99_outro`) has `status === "approved"`
 *   3. `finalRenderUnlocked === true`
 *   4. Every scene file exists in `src/scenes/<video-name>/` and is registered in `registry.ts`
 *   5. `<video-name>` is registered in `src/scenes/dioramaRegistry.ts`
 *
 * Exits with code 1 and lists every failing gate if ANY check fails.
 *
 * Usage:
 *   node scripts/check_final_gate.mjs <video-name>
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");

const [, , videoName] = process.argv;
if (!videoName) {
  console.error("Usage: node scripts/check_final_gate.mjs <video-name>");
  process.exit(1);
}

const statusPath = path.join(ROOT, "public", videoName, "scene_status.json");
const scenesDir = path.join(ROOT, "src", "scenes", videoName);
const registryPath = path.join(scenesDir, "registry.ts");
const rootRegistryPath = path.join(ROOT, "src", "scenes", "dioramaRegistry.ts");

const errors = [];

if (!fs.existsSync(statusPath)) {
  console.error(`[GATE BLOCKED] Missing ${path.relative(ROOT, statusPath)}`);
  process.exit(1);
}

const data = JSON.parse(fs.readFileSync(statusPath, "utf8"));
const scenes = Array.isArray(data.scenes) ? data.scenes : [];

if (scenes.length === 0) {
  errors.push("scene_status.json contains zero scenes.");
}

if (data.finalRenderUnlocked !== true) {
  errors.push("finalRenderUnlocked is false (approve all scenes including 99_outro first).");
}

const registryText = fs.existsSync(registryPath) ? fs.readFileSync(registryPath, "utf8") : null;
if (registryText === null) {
  errors.push(`Missing registry file: ${path.relative(ROOT, registryPath)}`);
}

const rootRegistryText = fs.existsSync(rootRegistryPath)
  ? fs.readFileSync(rootRegistryPath, "utf8")
  : "";
const rootKeyRegex = new RegExp(`["']?${videoName.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}["']?\\s*:`);
if (!rootKeyRegex.test(rootRegistryText)) {
  errors.push(`"${videoName}" is not registered in src/scenes/dioramaRegistry.ts`);
}

for (const sc of scenes) {
  const id = sc.id || "<missing-id>";
  const file = sc.file || "";
  if (sc.status !== "approved") {
    errors.push(`Scene "${id}" status is "${sc.status}" (must be "approved").`);
  }
  if (!file || !fs.existsSync(path.join(scenesDir, file))) {
    errors.push(`Scene "${id}" file missing: src/scenes/${videoName}/${file}`);
  }
  if (registryText !== null) {
    const escapedId = id.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const entryRegex = new RegExp(`["']?${escapedId}["']?\\s*:`);
    if (!entryRegex.test(registryText)) {
      errors.push(`Scene "${id}" is not registered in src/scenes/${videoName}/registry.ts`);
    }
  }
}

if (errors.length > 0) {
  console.error(`\n[GATE BLOCKED] Final render refused for "${videoName}" (${errors.length} issue(s)):`);
  for (const err of errors) {
    console.error(`  - ${err}`);
  }
  process.exit(1);
}

console.log(
  `[GATE PASSED] "${videoName}" — all ${scenes.length} scene(s) approved, registered, and finalRenderUnlocked=true.`
);
process.exit(0);
