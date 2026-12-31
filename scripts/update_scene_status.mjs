#!/usr/bin/env node
/**
 * Scene Approval State Machine CLI (`public/<video-name>/scene_status.json`).
 *
 * Usage:
 *   node scripts/update_scene_status.mjs <video-name> review <sceneId>
 *   node scripts/update_scene_status.mjs <video-name> approve <sceneId>
 *   node scripts/update_scene_status.mjs <video-name> status
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");

const [, , videoName, action, sceneId] = process.argv;

if (!videoName || !action || (action !== "status" && !sceneId)) {
  console.error(
    [
      "Usage:",
      "  node scripts/update_scene_status.mjs <video-name> review <sceneId>",
      "  node scripts/update_scene_status.mjs <video-name> approve <sceneId>",
      "  node scripts/update_scene_status.mjs <video-name> status",
    ].join("\n")
  );
  process.exit(1);
}

const statusPath = path.join(ROOT, "public", videoName, "scene_status.json");
if (!fs.existsSync(statusPath)) {
  console.error(`[ERROR] Missing ${path.relative(ROOT, statusPath)}`);
  process.exit(1);
}

const data = JSON.parse(fs.readFileSync(statusPath, "utf8"));
const scenes = Array.isArray(data.scenes) ? data.scenes : [];

function save() {
  fs.writeFileSync(statusPath, `${JSON.stringify(data, null, 2)}\n`, "utf8");
}

function printChecklist() {
  const approvedCount = scenes.filter((s) => s.status === "approved").length;
  console.log(`\n=== SCENE STATUS | ${videoName} (${approvedCount}/${scenes.length} approved) ===`);
  console.log(`  currentSceneId      : ${data.currentSceneId ?? "(none)"}`);
  console.log(`  finalRenderUnlocked : ${Boolean(data.finalRenderUnlocked)}\n`);
  for (let i = 0; i < scenes.length; i++) {
    const s = scenes[i];
    const mark =
      s.status === "approved" ? "[APPROVED]" : s.status === "in_review" ? "[IN_REVIEW]" : "[PENDING]";
    const marker = s.id === data.currentSceneId ? "<-" : "  ";
    console.log(
      `  ${String(i + 1).padStart(2, "0")}. ${mark.padEnd(11)} ${s.id.padEnd(12)} ${String(s.file || "").padEnd(14)} f${s.startFrame}..${s.endFrame} (rev ${s.revisions ?? 0}) ${marker}`
    );
  }
  console.log("");
}

if (action === "status") {
  printChecklist();
  process.exit(0);
}

const target = scenes.find((s) => s.id === sceneId);
if (!target) {
  console.error(`[ERROR] Scene "${sceneId}" not found in ${path.relative(ROOT, statusPath)}`);
  process.exit(1);
}

if (action === "review") {
  target.status = "in_review";
  target.revisions = Number(target.revisions ?? 0) + 1;
  data.currentSceneId = target.id;
  save();
  console.log(
    `[OK] "${target.id}" -> in_review (rev ${target.revisions}). HARD STOP: await user approve / fix / redo.`
  );
  printChecklist();
  process.exit(0);
}

if (action === "approve") {
  target.status = "approved";
  const nextPending = scenes.find((s) => s.status === "pending");
  const allApproved = scenes.every((s) => s.status === "approved");

  if (target.id === "99_outro" && allApproved) {
    data.finalRenderUnlocked = true;
    data.currentSceneId = null;
    save();
    console.log(`[OK] "99_outro" approved -> ALL ${scenes.length} SCENES APPROVED. finalRenderUnlocked=true.`);
    console.log("Ask user to confirm `render final` before running final render.");
    printChecklist();
    process.exit(0);
  }

  if (nextPending) {
    data.currentSceneId = nextPending.id;
    data.finalRenderUnlocked = false;
    save();
    console.log(`[OK] "${target.id}" approved -> next scene: "${nextPending.id}" (${nextPending.file}).`);
    printChecklist();
    process.exit(0);
  }

  if (allApproved) {
    data.finalRenderUnlocked = true;
    data.currentSceneId = null;
    save();
    console.log(`[OK] "${target.id}" approved -> ALL ${scenes.length} SCENES APPROVED. finalRenderUnlocked=true.`);
    printChecklist();
    process.exit(0);
  }

  save();
  console.log(`[OK] "${target.id}" approved. Some scenes are still awaiting review.`);
  printChecklist();
  process.exit(0);
}

console.error(`[ERROR] Unknown action "${action}". Expected: review | approve | status`);
process.exit(1);
