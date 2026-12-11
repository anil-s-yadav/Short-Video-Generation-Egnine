#!/usr/bin/env node
/**
 * One-Command Universal Short Builder (`30fps` default, Multi-PC Auto-Tuned).
 *
 * Automates the full fast-turnaround pipeline for any newly dropped folder:
 *   1. Adopts/normalizes `public/<raw-folder>/` -> `public/<slug>/`
 *   2. Archives raw source files safely into git-ignored `raw-assets/<slug>/`
 *   3. Tightens voiceover (>0.12s silences, 0ms loop cut, -14 LUFS) & aligns `script.txt` -> `src/data/<slug>_timeline.json`
 *   4. Encodes cropped & sped `1080x1920` clips in parallel using host GPU/FFmpeg (`h264_nvenc` / `h264_qsv` / `libx264`)
 *   5. Scaffolds a lean `DarkPsychologyShort` wrapper + `ViralThumbnail` + `Root.tsx` registration
 *   6. Runs `tsc --noEmit` & optional QA/render via `smart-render.js`
 *
 * Usage:
 *   npm run build:short my-topic [--fps=30] [--speed=1.15] [--render] [--thumb] [--qa=0]
 */
const fs = require("node:fs");
const path = require("node:path");
const { execFileSync, spawnSync } = require("node:child_process");
const { detectHardwareCapabilities } = require("./lib/media-tools");

const ROOT = path.resolve(__dirname, "..");
const args = process.argv.slice(2);
const rawSlug = args.find((a) => !a.startsWith("--"));

if (!rawSlug) {
  console.error('Usage: npm run build:short <slug> [--fps=30] [--speed=1.15] [--headline="..."] [--render] [--thumb]');
  process.exit(1);
}

const toKebab = (s) => s.toLowerCase().replace(/[^a-z0-9-]+/g, "-").replace(/^-|-$/g, "");
const getArg = (prefix, fallback) => {
  const f = args.find((a) => a.startsWith(prefix));
  return f ? f.slice(prefix.length) : fallback;
};

const slug = toKebab(rawSlug);
const pascal = slug.split("-").map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join("");
const snake = slug.replace(/-/g, "_");
const fps = Number(getArg("--fps=", "30"));
const speed = Number(getArg("--speed=", "1.15"));
const headline = getArg("--headline=", slug.replace(/-/g, " ").toUpperCase());
const shouldRender = args.includes("--render");
const shouldThumb = args.includes("--thumb");
const qaArg = getArg("--qa=", null);

const hw = detectHardwareCapabilities(ROOT);
console.log(
  `\n=== BUILD SHORT (${slug}) | host=${hw.hostname} (${hw.tier}, ${hw.logicalCpus}T/${hw.totalRamGb}GB, encoder=${hw.preferredEncoder}, ffmpeg=${hw.isFullFfmpegBuild ? "full" : "pyav"}) ===`
);

// 1. Adopt dropped folder into public/<slug> & archive raw assets cleanly into raw-assets/<slug>
const publicRoot = path.join(ROOT, "public");
const pubDir = path.join(publicRoot, slug);
const rawDir = path.join(ROOT, "raw-assets", slug);
fs.mkdirSync(rawDir, { recursive: true });

if (!fs.existsSync(pubDir) && fs.existsSync(publicRoot)) {
  const match = fs.readdirSync(publicRoot, { withFileTypes: true }).find((d) => d.isDirectory() && toKebab(d.name) === slug);
  if (match) fs.renameSync(path.join(publicRoot, match.name), pubDir);
}

// Move unreferenced raw MP4s/voiceover/script from public/<slug>/ into raw-assets/<slug>/
if (fs.existsSync(pubDir)) {
  for (const item of fs.readdirSync(pubDir, { withFileTypes: true })) {
    const src = path.join(pubDir, item.name);
    if (item.isFile() && /\.(mp4|mov|mp3|wav|m4a|txt)$/i.test(item.name) && item.name !== "vo_master.wav") {
      const dst = path.join(rawDir, item.name);
      if (!fs.existsSync(dst)) fs.renameSync(src, dst);
    } else if (item.isDirectory() && item.name === "clips") {
      const hasRawFiles = fs.readdirSync(rawDir).some((f) => f.endsWith(".mp4"));
      if (!hasRawFiles) {
        for (const cf of fs.readdirSync(src)) {
          if (/\.mp4$/i.test(cf)) fs.renameSync(path.join(src, cf), path.join(rawDir, cf));
        }
      }
    }
  }
}

const pyBin = hw.pythonBin || (process.platform === "win32" ? "python" : "python3");

// 2. Prepare parallel hardware-accelerated clips first so prepare_audio maps exact clip paths
console.log("\n[STEP 1/4] Parallel hardware clip preprocessing...");
const clipRes = spawnSync(
  pyBin,
  ["-u", path.join(ROOT, "scripts", "prepare_clips.py"), slug, `--fps=${fps}`, `--speed=${speed}`],
  { cwd: ROOT, stdio: "inherit" }
);
if (clipRes.status !== 0) process.exit(clipRes.status || 1);

// 3. Tighten audio + run Whisper DP alignment against script.txt
console.log("\n[STEP 2/4] Audio tighten + Whisper script.txt alignment...");
const audioRes = spawnSync(
  pyBin,
  ["-u", path.join(ROOT, "scripts", "prepare_audio.py"), slug, `--fps=${fps}`],
  { cwd: ROOT, stdio: "inherit" }
);
if (audioRes.status !== 0) process.exit(audioRes.status || 1);

// 4. Scaffold minimal JSON-driven episode files if not yet present
console.log("\n[STEP 3/4] Wiring minimal DarkPsychologyShort template & Root.tsx...");
const timelineJsonPath = path.join(ROOT, "src", "data", `${snake}_timeline.json`);
const timeline = JSON.parse(fs.readFileSync(timelineJsonPath, "utf8"));
const epDir = path.join(ROOT, "src", "scenes", slug);
fs.mkdirSync(epDir, { recursive: true });

fs.writeFileSync(
  path.join(epDir, "episode.config.json"),
  JSON.stringify(
    {
      slug,
      fps: timeline.fps,
      totalFrames: timeline.totalFrames,
      compositionId: `${pascal}Short`,
      thumbId: `${pascal}Thumb`,
      outFile: `${snake}_short.mp4`,
      scenes: timeline.scenes.map((s) => ({
        id: s.id,
        name: s.name,
        clip: s.clip,
        start: s.startFrame,
        end: s.endFrame,
      })),
    },
    null,
    2
  )
);

const shortPath = path.join(epDir, `${pascal}Short.tsx`);
if (!fs.existsSync(shortPath)) {
  fs.writeFileSync(
    shortPath,
    `import React from "react";
import { DarkPsychologyShort, type DarkTimelineSpec } from "../../engine";
import timelineData from "../../data/${snake}_timeline.json";

export const ${pascal}Short: React.FC<{ overlayOnly?: boolean }> = ({ overlayOnly = false }) => {
  return <DarkPsychologyShort timeline={timelineData as unknown as DarkTimelineSpec} overlayOnly={overlayOnly} />;
};
`
  );
}

const thumbPath = path.join(epDir, `${pascal}Thumb.tsx`);
if (!fs.existsSync(thumbPath)) {
  const firstClip = timeline.scenes?.[0]?.clip || `${slug}/clips/01.mp4`;
  fs.writeFileSync(
    thumbPath,
    `import React from "react";
import { PSYCH_HINDI_FONT, PSYCH_UI_FONT, ViralThumbnail } from "../../engine";

export const ${pascal}Thumb: React.FC = () => {
  return (
    <ViralThumbnail
      clipSrc="${firstClip}"
      clipStartFrom={1}
      mediaScale={1.06}
      mediaFilter="contrast(1.18) saturate(1.24) brightness(1.06)"
      accentColor="#FF2A2A"
      highlightColor="#FFD700"
      liveBadge="PSYCHOLOGY SECRET"
      headline="${headline}"
      stampText="🚫 सच जान लो!"
      bottomHook="आख़िर तक देखो! 👀⚡"
      spotlight={{ x: 540, y: 880, radius: 120, color: "#FFD700", label: "SECRET!" }}
      arrow={{ x1: 900, y1: 1240, cx: 780, cy: 1090, x2: 645, y2: 940, color: "#FF2A2A", strokeWidth: 14 }}
      displayFont={PSYCH_HINDI_FONT}
      uiFont={PSYCH_UI_FONT}
      topOffsetPx={64}
      bottomOffsetPx={170}
    />
  );
};
`
  );
}

const rootTsxPath = path.join(ROOT, "src", "Root.tsx");
let rootText = fs.readFileSync(rootTsxPath, "utf8");
if (!rootText.includes(`id="${pascal}Short"`)) {
  const impAnchor = "// __AUTO_EPISODE_IMPORTS__";
  const compAnchor = "{/* __AUTO_EPISODES__ */}";
  const imp =
    `import { ${pascal}Short } from "./scenes/${slug}/${pascal}Short";\n` +
    `import { ${pascal}Thumb } from "./scenes/${slug}/${pascal}Thumb";\n` +
    `import ${snake}Timeline from "./data/${snake}_timeline.json";\n` +
    impAnchor;
  const comp =
    `{/* --- ${pascal} (${timeline.fps}fps) --- */}\n` +
    `      <Composition\n` +
    `        id="${pascal}Short"\n` +
    `        component={${pascal}Short}\n` +
    `        durationInFrames={${snake}Timeline.totalFrames}\n` +
    `        fps={${snake}Timeline.fps}\n` +
    `        width={1080}\n` +
    `        height={1920}\n` +
    `      />\n` +
    `      <Still\n` +
    `        id="${pascal}Thumb"\n` +
    `        component={${pascal}Thumb}\n` +
    `        width={1080}\n` +
    `        height={1920}\n` +
    `      />\n\n      ` +
    compAnchor;
  rootText = rootText.replace(impAnchor, imp).replace(compAnchor, comp);
  fs.writeFileSync(rootTsxPath, rootText);
}

console.log("\n[STEP 4/4] Running TypeScript verification...");
execFileSync(process.platform === "win32" ? "npx.cmd" : "npx", ["tsc", "--noEmit"], {
  cwd: ROOT,
  stdio: "inherit",
});

if (shouldRender || shouldThumb || qaArg !== null) {
  const renderArgs = ["scripts/smart-render.js", slug];
  if (shouldThumb) renderArgs.push("--thumb");
  if (qaArg !== null) renderArgs.push(`--qa=${qaArg}`);
  if (!shouldRender) renderArgs.push("--qa-only");
  const ren = spawnSync("node", renderArgs, { cwd: ROOT, stdio: "inherit" });
  if (ren.status !== 0) process.exit(ren.status || 1);
}

console.log(`\n[READY] ${pascal}Short wired cleanly at ${timeline.fps}fps (${timeline.totalFrames} frames)!`);
