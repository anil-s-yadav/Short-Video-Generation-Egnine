#!/usr/bin/env node
/**
 * Universal Incremental Scene-Cached Renderer (Multi-Episode)
 *
 * Works for DoomMaskShort AND any episode created via `npm run new:episode <slug>`.
 * Hashes each scene + shared files so only modified scenes re-render, supports
 * fast `--draft` previews (540x960 ultrafast) and full `1080x1920` exports.
 *
 * Usage:
 *   npm run render -- doom-mask                # Smart-render changed scenes of doom-mask
 *   npm run render -- my-topic --draft         # Fast 540x960 draft preview
 *   npm run render -- my-topic --scene=2       # Force re-render Scene 2 only
 *   npm run render -- my-topic --all           # Force re-render all scenes
 */

const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");
const { execSync } = require("node:child_process");

const ROOT = path.resolve(__dirname, "..");

const DOOM_MASK_LEGACY_CONFIG = {
  slug: "doom-mask",
  compositionId: "DoomMaskShort",
  outFile: "doom-mask-short.mp4",
  scenes: [
    { id: 1, name: "Scene1_HookDeal", start: 0, end: 539 },
    { id: 2, name: "Scene2_TrailerViewsCollage", start: 540, end: 1202 },
    { id: 3, name: "Scene3_MaskNeverRemoved", start: 1203, end: 1875 },
    { id: 4, name: "Scene4_ThreeReasonsInterrupt", start: 1876, end: 2174 },
    { id: 5, name: "Scene5_IronManTrap", start: 2175, end: 2952 },
    { id: 6, name: "Scene6_ComicFear", start: 2953, end: 3540 },
    { id: 7, name: "Scene7_ScarcityMarketing", start: 3541, end: 4495 },
    { id: 8, name: "Scene8_MasterstrokeVote", start: 4496, end: 5259 },
  ],
};

const args = process.argv.slice(2);
const slugArg = args.find((a) => !a.startsWith("--")) || "doom-mask";
const isDraft = args.includes("--draft");
const forceAll = args.includes("--all");
const forceAudio = args.includes("--audio") || forceAll;
const sceneArg = args.find((a) => a.startsWith("--scene="));
const forcedScenes = new Set(
  sceneArg
    ? sceneArg
        .replace("--scene=", "")
        .split(",")
        .map((n) => Number(n.trim()))
        .filter((n) => !Number.isNaN(n))
    : []
);

const configPath = path.join(ROOT, "src", "scenes", slugArg, "episode.config.json");
const epConfig = fs.existsSync(configPath)
  ? JSON.parse(fs.readFileSync(configPath, "utf8"))
  : slugArg === "doom-mask"
  ? DOOM_MASK_LEGACY_CONFIG
  : null;

if (!epConfig) {
  console.error(`Episode config not found: ${configPath}`);
  console.error(`Create an episode first with: npm run new:episode ${slugArg}`);
  process.exit(1);
}

const modeTag = isDraft ? "draft" : "final";
const CACHE_DIR = path.join(ROOT, ".render-cache", `${epConfig.slug}-${modeTag}`);
const TEMP_DIR = path.join(ROOT, ".remotion-tmp");
const baseOutName = epConfig.outFile || `${epConfig.slug}.mp4`;
const OUT_FILE = path.join(
  ROOT,
  "out",
  isDraft ? baseOutName.replace(/\.mp4$/i, "-draft.mp4") : baseOutName
);

function hashFiles(filePaths) {
  const h = crypto.createHash("sha256");
  for (const fp of filePaths.sort()) {
    if (fs.existsSync(fp)) {
      h.update(fp);
      h.update(fs.readFileSync(fp));
    }
  }
  return h.digest("hex").slice(0, 16);
}

function getAllFiles(dir) {
  if (!fs.existsSync(dir)) return [];
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...getAllFiles(full));
    else out.push(full);
  }
  return out;
}

function run(cmd) {
  console.log(`\n> ${cmd}`);
  execSync(cmd, {
    cwd: ROOT,
    stdio: "inherit",
    env: {
      ...process.env,
      TEMP: TEMP_DIR,
      TMP: TEMP_DIR,
      TMPDIR: TEMP_DIR,
    },
  });
}

fs.mkdirSync(CACHE_DIR, { recursive: true });
fs.mkdirSync(TEMP_DIR, { recursive: true });
fs.mkdirSync(path.dirname(OUT_FILE), { recursive: true });

const manifestPath = path.join(CACHE_DIR, "manifest.json");
const manifest = fs.existsSync(manifestPath)
  ? JSON.parse(fs.readFileSync(manifestPath, "utf8"))
  : { scenes: {}, audio: "" };

const epScenesDir = path.join(ROOT, "src", "scenes", epConfig.slug);
const masterTsx =
  fs
    .readdirSync(epScenesDir)
    .find((f) => f.endsWith("Short.tsx")) || `${epConfig.compositionId}.tsx`;

const epHelperFiles = getAllFiles(epScenesDir).filter(
  (f) => !f.includes("Scene") && (f.endsWith(".ts") || f.endsWith(".tsx") || f.endsWith(".json"))
);

const sharedFiles = [
  ...getAllFiles(path.join(ROOT, "src", "components")),
  ...getAllFiles(path.join(ROOT, "src", "engine")),
  ...getAllFiles(path.join(ROOT, "src", "styles")),
  ...epHelperFiles,
];

const renderFlags = isDraft
  ? "--scale=0.5 --x264-preset=ultrafast --crf=24 --concurrency=4 --gl=angle"
  : "--x264-preset=veryfast --crf=18 --concurrency=4 --gl=angle";

// 1. Render changed/forced scenes (video-only segments)
for (const scene of epConfig.scenes) {
  const sceneFile = path.join(epScenesDir, `${scene.name}.tsx`);
  const sceneHash = hashFiles([sceneFile, ...sharedFiles]);
  const segPath = path.join(CACHE_DIR, `scene-${scene.id}.mp4`);

  const needsRender =
    forceAll ||
    forcedScenes.has(scene.id) ||
    !fs.existsSync(segPath) ||
    manifest.scenes[scene.id] !== sceneHash;

  if (!needsRender) {
    console.log(`[CACHE HIT] ${epConfig.slug} Scene ${scene.id} (${scene.name}) -> reusing`);
    continue;
  }

  console.log(
    `[RENDER:${modeTag.toUpperCase()}] Scene ${scene.id} (${scene.name}, frames ${scene.start}-${scene.end})...`
  );
  run(
    `npx remotion render src/index.ts ${epConfig.compositionId} "${segPath}" --frames=${scene.start}-${scene.end} --muted --codec=h264 --pixel-format=yuv420p ${renderFlags} --overwrite`
  );
  manifest.scenes[scene.id] = sceneHash;
  fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2));
}

// 2. Render audio track if composition contains audio
const audioPath = path.join(CACHE_DIR, "audio.aac");
const audioHash = hashFiles([
  ...epHelperFiles,
  ...epConfig.scenes.map((s) => path.join(epScenesDir, `${s.name}.tsx`)),
  ...getAllFiles(path.join(ROOT, "src", "engine", "audio")),
]);

let hasAudio = fs.existsSync(audioPath);
if (forceAudio || !hasAudio || manifest.audio !== audioHash) {
  console.log(`[AUDIO] Checking & mixing audio for ${epConfig.compositionId}...`);
  try {
    run(
      `npx remotion render src/index.ts ${epConfig.compositionId} "${audioPath}" --codec=aac --overwrite`
    );
    hasAudio = fs.existsSync(audioPath);
    manifest.audio = audioHash;
    fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2));
  } catch (_e) {
    // Visual-only starter scaffolds with no <Audio> tag skip audio muxing cleanly
    hasAudio = false;
    console.log("[AUDIO] No audio tracks detected in composition; producing video-only MP4.");
  }
} else {
  console.log("[CACHE HIT] Audio track unchanged -> reusing");
}

// 3. Concat scene MP4 segments & mux audio
const concatListPath = path.join(CACHE_DIR, "concat.txt");
const concatLines = epConfig.scenes.map((s) => `file 'scene-${s.id}.mp4'`).join("\n");
fs.writeFileSync(concatListPath, concatLines, "utf8");

const videoOnlyPath = path.join(CACHE_DIR, "video-concat.mp4");
console.log("\n[MUX] Concatenating scenes...");
run(
  `npx remotion ffmpeg -y -f concat -safe 0 -i "${concatListPath}" -c copy "${videoOnlyPath}"`
);

if (hasAudio) {
  run(
    `npx remotion ffmpeg -y -i "${videoOnlyPath}" -i "${audioPath}" -c:v copy -c:a copy -shortest -movflags +faststart "${OUT_FILE}"`
  );
} else {
  fs.copyFileSync(videoOnlyPath, OUT_FILE);
}

fs.rmSync(TEMP_DIR, { recursive: true, force: true });
console.log(`\n[DONE] Built ${OUT_FILE}`);
