#!/usr/bin/env node
/**
 * High-Retention UltraMinds-Style Episode Generator (`60fps`, Editing-First Engine)
 *
 * Scaffolds a ready-to-render 9:16 YouTube Short (`1080x1920`, `60fps`) + Thumbnail Still
 * wired to:
 *   - Canonical `kebab-case` public/<slug>/ (auto-adopts Space / snake_case dropped folders)
 *   - Centralized BGM from public/bgm/ (`src/engine/audio/bgmMap.ts`)
 *   - `SceneStage` + `EditFX` primitives (`PunchZoom`, `WhipCut`, `ImpactFlash`, `HudBadge`, `WordPunch`)
 *   - Mobile Shorts Safe Zone (`18%` top to `28%` bottom, `>= 12%` right-edge clearance)
 *   - Seamless loop bridge + `episode.config.json` for fast incremental `npm run render -- <slug>`
 *
 * Usage:
 *   npm run new:episode fake-paneer -- --title="FAKE PANEER" --bgm=investigativePulse
 */

const fs = require("node:fs");
const path = require("node:path");

const ROOT = path.resolve(__dirname, "..");

const args = process.argv.slice(2);
const rawSlug = args.find((a) => !a.startsWith("--"));

if (!rawSlug) {
  console.error(
    'Usage: npm run new:episode <slug> [--title="HEADLINE"] [--fps=60] [--bgm=suspenseMystery]'
  );
  process.exit(1);
}

const toKebabSlug = (name) =>
  name
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/^-|-$/g, "");

const slug = toKebabSlug(rawSlug);
const pascal = slug
  .split("-")
  .map((p) => p.charAt(0).toUpperCase() + p.slice(1))
  .join("");
const prefixUpper = pascal.toUpperCase();

const getArg = (prefix, fallback) => {
  const f = args.find((a) => a.startsWith(prefix));
  return f ? f.slice(prefix.length) : fallback;
};

const VALID_BGMS = ["suspenseMystery", "investigativePulse", "noirMystery", "rainThriller"];
const bgmArg = getArg("--bgm=", "suspenseMystery");
const bgmKey = VALID_BGMS.includes(bgmArg) ? bgmArg : "suspenseMystery";
const title = getArg("--title=", slug.replace(/-/g, " ").toUpperCase());
const fps = Number(getArg("--fps=", "60"));

// 30s starter rhythm @ 60fps (adjust via timeline.ts after ffmpeg silencedetect)
const s1Frames = Math.round(9 * fps);
const s2Frames = Math.round(12 * fps);
const s3Frames = Math.round(9 * fps);
const totalFrames = s1Frames + s2Frames + s3Frames;

const publicRoot = path.join(ROOT, "public");
const publicDir = path.join(publicRoot, slug);
const scenesDir = path.join(ROOT, "src", "scenes", slug);
const thumbFile = path.join(scenesDir, `${pascal}Thumb.tsx`);
const rootTsx = path.join(ROOT, "src", "Root.tsx");

if (fs.existsSync(scenesDir)) {
  console.error(`Episode already exists: ${scenesDir}`);
  process.exit(1);
}

// Adopt any existing dropped folder (e.g. "Fake Paneer" or "fake_paneer") instead of duplicating it
if (!fs.existsSync(publicDir) && fs.existsSync(publicRoot)) {
  const match = fs
    .readdirSync(publicRoot, { withFileTypes: true })
    .find((d) => d.isDirectory() && d.name !== slug && toKebabSlug(d.name) === slug);
  if (match) {
    fs.renameSync(path.join(publicRoot, match.name), publicDir);
    console.log(`Adopted existing folder public/${match.name} -> public/${slug}`);
  }
}

fs.mkdirSync(publicDir, { recursive: true });
fs.mkdirSync(path.join(publicDir, "clips"), { recursive: true });
fs.mkdirSync(path.join(publicDir, "cutouts"), { recursive: true });
fs.mkdirSync(scenesDir, { recursive: true });

fs.writeFileSync(
  path.join(publicDir, "DROP_ASSETS_HERE.txt"),
  `Episode: ${slug} (${fps}fps, bgmKey: ${bgmKey})\n\n` +
    `1. Keep voiceover.mp3 inside public/${slug}/ (keep shared BGMs inside public/bgm/ + src/engine/audio/bgmMap.ts)\n` +
    `2. Trim any pause > 0.10s and generate Remotion segment timings:\n` +
    `   npm run tighten:vo ${slug}\n` +
    `3. Store processed proxy B-roll in public/${slug}/clips/ and clean transparent cutouts in public/${slug}/cutouts/\n` +
    `4. Render fast draft preview:  npm run render -- ${slug} --draft\n` +
    `5. Render production 1080x1920: npm run render -- ${slug}\n`
);

fs.writeFileSync(
  path.join(scenesDir, "episode.config.json"),
  JSON.stringify(
    {
      slug,
      fps,
      compositionId: `${pascal}Short`,
      thumbId: `${pascal}Thumb`,
      outFile: `${slug}-short.mp4`,
      scenes: [
        { id: 1, name: "Scene1_Hook", start: 0, end: s1Frames - 1 },
        { id: 2, name: "Scene2_Breakdown", start: s1Frames, end: s1Frames + s2Frames - 1 },
        { id: 3, name: "Scene3_ClimaxLoop", start: s1Frames + s2Frames, end: totalFrames - 1 },
      ],
    },
    null,
    2
  )
);

fs.writeFileSync(
  path.join(scenesDir, "timeline.ts"),
  `/**
 * Exact voiceover synchronization for ${pascal}Short (${fps}fps).
 * Replace starter window durations after running ffmpeg silencedetect on public/${slug}/voiceover.mp3.
 */
export const ${prefixUpper}_FPS = ${fps};
export const ${prefixUpper}_PLAYBACK_RATE = 1.0;
export const ${prefixUpper}_TOTAL_FRAMES = ${totalFrames};

export const voSecToFrame = (sec: number): number => Math.round(sec * ${prefixUpper}_FPS);

export interface SceneWindow {
  id: number;
  name: string;
  start: number;
  end: number;
  duration: number;
}

export const ${prefixUpper}_SCENES: SceneWindow[] = [
  { id: 1, name: "Scene1_Hook", start: 0, end: ${s1Frames - 1}, duration: ${s1Frames} },
  { id: 2, name: "Scene2_Breakdown", start: ${s1Frames}, end: ${s1Frames + s2Frames - 1}, duration: ${s2Frames} },
  { id: 3, name: "Scene3_ClimaxLoop", start: ${s1Frames + s2Frames}, end: ${totalFrames - 1}, duration: ${s3Frames} },
];

export const ${prefixUpper}_BGM_DROPOUTS = [
  {
    startSec: 20.5,
    endSec: 21.7,
    dipVolume: 0.005,
    rampSec: 0.14,
  },
];
`
);

// Scene 1: UltraMinds Hook
fs.writeFileSync(
  path.join(scenesDir, "Scene1_Hook.tsx"),
  `import React from "react";
import {
  FocalSpotlight,
  HudBadge,
  ImpactFlash,
  PunchZoom,
  SceneStage,
  WidgetSfx,
  WordPunch,
} from "../../engine";

export const Scene1_Hook: React.FC = () => {
  return (
    <SceneStage
      mode="macro"
      macroGradient="radial-gradient(circle at 46% 45%, #162235 0%, #070D17 65%, #030509 100%)"
      macroGridColor="rgba(56, 189, 248, 0.08)"
      lightingPreset="night"
      lightingIntensity={0.4}
      shakeAtFrame={[{ frame: 12, intensity: 4, durationFrames: 4 }]}
      transitionIn={{ type: "none" }}
      transitionOut={{ type: "none" }}
    >
      <WidgetSfx sfx="uiPop" from={12} durationInFrames={16} volume={0.18} />
      <ImpactFlash atFrame={12} durationFrames={10} color="#FF3B30" peakOpacity={0.35} />

      <FocalSpotlight innerRadiusPct={34} edgeOpacity={0.75} />

      <PunchZoom
        keyframes={[
          { frame: 0, scale: 1.15 },
          { frame: 140, scale: 1.04 },
        ]}
      >
        <div style={{ width: "100%", height: "100%" }} />
      </PunchZoom>

      <HudBadge text="STOP WATCHING" top="22%" enterFrame={12} />
      <WordPunch text="${title}" color="#FFAE00" fontSize={72} enterFrame={36} top="62%" />
    </SceneStage>
  );
};
`
);

// Scene 2: Dynamic Breakdown
fs.writeFileSync(
  path.join(scenesDir, "Scene2_Breakdown.tsx"),
  `import React from "react";
import {
  CounterPunch,
  FocalSpotlight,
  SceneStage,
  WhipCut,
  WidgetSfx,
  WordPunch,
} from "../../engine";

export const Scene2_Breakdown: React.FC = () => {
  return (
    <SceneStage
      mode="macro"
      macroGradient="radial-gradient(circle at 46% 45%, #181E2E 0%, #070B13 65%, #030508 100%)"
      macroGridColor="rgba(255, 174, 0, 0.07)"
      lightingPreset="neutral"
      lightingIntensity={0.3}
      transitionIn={{ type: "dissolve", frames: 6 }}
      transitionOut={{ type: "dissolve", frames: 6 }}
    >
      <WidgetSfx sfx="softWhoosh" from={12} durationInFrames={14} volume={0.18} />
      <FocalSpotlight innerRadiusPct={34} edgeOpacity={0.72} />

      <WhipCut enterFrame={6} direction="left" durationFrames={8}>
        <CounterPunch to={100} suffix="%" enterFrame={20} rollFrames={30} color="#38BDF8" top="44%" />
        <WordPunch text="HIDDEN TRUTH" color="#FF3B30" fontSize={68} enterFrame={90} top="64%" />
      </WhipCut>
    </SceneStage>
  );
};
`
);

// Scene 3: Climax + Seamless Loop Cut
fs.writeFileSync(
  path.join(scenesDir, "Scene3_ClimaxLoop.tsx"),
  `import React from "react";
import {
  FocalSpotlight,
  ImpactFlash,
  SceneStage,
  WidgetSfx,
  WordPunch,
} from "../../engine";

export const Scene3_ClimaxLoop: React.FC = () => {
  return (
    <SceneStage
      mode="macro"
      macroGradient="radial-gradient(circle at 46% 45%, #0D2922 0%, #061410 65%, #020806 100%)"
      macroGridColor="rgba(34, 197, 94, 0.08)"
      lightingPreset="morning-sunbeam"
      lightingIntensity={0.28}
      transitionIn={{ type: "dissolve", frames: 6 }}
      transitionOut={{ type: "none" }}
    >
      <WidgetSfx sfx="successDing" from={24} durationInFrames={32} volume={0.2} />
      <ImpactFlash atFrame={${s3Frames - 18}} durationFrames={10} color="#22D3EE" peakOpacity={0.45} />
      <FocalSpotlight innerRadiusPct={36} edgeOpacity={0.74} />

      <WordPunch text="SAFE RULE" color="#22C55E" fontSize={74} enterFrame={24} exitFrame={${s3Frames - 28}} top="62%" />
    </SceneStage>
  );
};
`
);

// Master Composition
fs.writeFileSync(
  path.join(scenesDir, `${pascal}Short.tsx`),
  `import React from "react";
import { Series } from "remotion";
import { AudioEngine } from "../../engine";
import {
  ${prefixUpper}_BGM_DROPOUTS,
  ${prefixUpper}_PLAYBACK_RATE,
  ${prefixUpper}_SCENES,
} from "./timeline";
import { Scene1_Hook } from "./Scene1_Hook";
import { Scene2_Breakdown } from "./Scene2_Breakdown";
import { Scene3_ClimaxLoop } from "./Scene3_ClimaxLoop";

const SCENE_COMPONENTS: React.FC[] = [
  Scene1_Hook,
  Scene2_Breakdown,
  Scene3_ClimaxLoop,
];

export const ${pascal}Short: React.FC = () => {
  return (
    <div
      style={{
        width: 1080,
        height: 1920,
        backgroundColor: "#04060B",
        position: "relative",
        overflow: "hidden",
      }}
    >
      <AudioEngine
        voiceoverSrc="${slug}/voiceover.mp3"
        voiceoverVolume={1.0}
        playbackRate={${prefixUpper}_PLAYBACK_RATE}
        bgmKey="${bgmKey}"
        bgmVolume={0.1}
        dropouts={${prefixUpper}_BGM_DROPOUTS}
        bgmLoop
        seamlessLoop
      />

      <Series>
        {${prefixUpper}_SCENES.map((scene, idx) => {
          const Comp = SCENE_COMPONENTS[idx];
          return (
            <Series.Sequence key={scene.id} durationInFrames={scene.duration}>
              <Comp />
            </Series.Sequence>
          );
        })}
      </Series>
    </div>
  );
};
`
);

// Matching Thumb Still
fs.writeFileSync(
  thumbFile,
  `import React from "react";
import { AbsoluteFill } from "remotion";
import { montserratFont } from "../../components/paper/fonts";

export const ${pascal}Thumb: React.FC = () => {
  return (
    <AbsoluteFill
      style={{
        background: "radial-gradient(circle at 50% 45%, #450A0A 0%, #090D16 62%, #030508 100%)",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "flex-start",
        paddingTop: 150,
      }}
    >
      <div
        style={{
          fontFamily: montserratFont,
          fontWeight: 900,
          fontSize: 96,
          color: "#FFFFFF",
          WebkitTextStroke: "14px #050608",
          paintOrder: "stroke fill",
          textAlign: "center",
          maxWidth: 920,
          lineHeight: 1.05,
        }}
      >
        ${title}
      </div>
      <div
        style={{
          marginTop: 22,
          padding: "12px 34px",
          backgroundColor: "#FF3B30",
          borderRadius: 16,
          border: "4px solid #FFFFFF",
          fontFamily: montserratFont,
          fontWeight: 900,
          fontSize: 52,
          color: "#FFFFFF",
        }}
      >
        DON&apos;T IGNORE
      </div>
    </AbsoluteFill>
  );
};
`
);

// Auto-wire into src/Root.tsx cleanly
let rootContent = fs.readFileSync(rootTsx, "utf8");
const importAnchor = "// __AUTO_EPISODE_IMPORTS__";
const compAnchor = "{/* __AUTO_EPISODES__ */}";

if (rootContent.includes(importAnchor) && rootContent.includes(compAnchor)) {
  const newImports =
    `import { ${pascal}Short } from "./scenes/${slug}/${pascal}Short";\n` +
    `import { ${pascal}Thumb } from "./scenes/${slug}/${pascal}Thumb";\n` +
    `import { ${prefixUpper}_FPS, ${prefixUpper}_TOTAL_FRAMES } from "./scenes/${slug}/timeline";\n` +
    importAnchor;

  const newComps =
    `{/* --- Novel Facts: ${pascal} (${fps}fps) --- */}\n` +
    `      <Composition\n` +
    `        id="${pascal}Short"\n` +
    `        component={${pascal}Short}\n` +
    `        durationInFrames={${prefixUpper}_TOTAL_FRAMES}\n` +
    `        fps={${prefixUpper}_FPS}\n` +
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

  rootContent = rootContent.replace(importAnchor, newImports).replace(compAnchor, newComps);
  fs.writeFileSync(rootTsx, rootContent);
  console.log(`Registered ${pascal}Short & ${pascal}Thumb in src/Root.tsx`);
}

console.log(`\nScaffolded 60fps episode "${slug}" [bgmKey=${bgmKey}, ${totalFrames} frames]`);
console.log(`- Fast draft render:  npm run render -- ${slug} --draft`);
console.log(`- Full smart render:  npm run render -- ${slug}`);
