#!/usr/bin/env node
/**
 * Multi-Topic, Multi-Style Episode Generator
 *
 * Scaffolds a ready-to-render 9:16 YouTube Short + Thumbnail Still in your chosen
 * human-editor visual style, pre-wired with episode.config.json for fast
 * incremental rendering (`npm run render -- <slug>`).
 *
 * Styles:
 *   paper-mystery  -> Johnny Harris / Novel Facts tactile paper, tape & red stamps
 *   kinetic-noir   -> MagnatesMedia / Vox moody obsidian, crimson highlight sweeps
 *   neon-cinema    -> Hype cinema B-roll breakdown, glowing amber/cyan contrast slates
 *
 * Usage:
 *   npm run new:episode iron-man-secret -- --style=kinetic-noir --title="IRON MAN SECRET"
 *   npm run new:episode gta7-myth -- --style=neon-cinema --fps=30
 */

const fs = require("node:fs");
const path = require("node:path");

const ROOT = path.resolve(__dirname, "..");

const args = process.argv.slice(2);
const rawSlug = args.find((a) => !a.startsWith("--"));

if (!rawSlug) {
  console.error(
    'Usage: npm run new:episode <slug> [--style=paper-mystery|kinetic-noir|neon-cinema] [--title="HEADLINE"] [--fps=30]'
  );
  process.exit(1);
}

const slug = rawSlug
  .toLowerCase()
  .replace(/[^a-z0-9-]+/g, "-")
  .replace(/^-|-$/g, "");

const pascal = slug
  .split("-")
  .map((p) => p.charAt(0).toUpperCase() + p.slice(1))
  .join("");

const prefixUpper = pascal.toUpperCase();

const getArg = (prefix, fallback) => {
  const f = args.find((a) => a.startsWith(prefix));
  return f ? f.slice(prefix.length) : fallback;
};

const VALID_STYLES = ["paper-mystery", "kinetic-noir", "neon-cinema"];
const styleArg = getArg("--style=", "kinetic-noir");
const styleId = VALID_STYLES.includes(styleArg) ? styleArg : "kinetic-noir";
const title = getArg("--title=", slug.replace(/-/g, " ").toUpperCase());
const fps = Number(getArg("--fps=", "30"));

// Default 3-scene starter rhythm (30s total @ default 30fps)
const s1Frames = Math.round(9 * fps);
const s2Frames = Math.round(12 * fps);
const s3Frames = Math.round(9 * fps);
const totalFrames = s1Frames + s2Frames + s3Frames;

const toKebabSlug = (name) =>
  name
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/^-|-$/g, "");

const publicRoot = path.join(ROOT, "public");
const publicDir = path.join(publicRoot, slug);
const scenesDir = path.join(ROOT, "src", "scenes", slug);
const thumbFile = path.join(ROOT, "src", "compositions", `${pascal}Thumb.tsx`);
const rootTsx = path.join(ROOT, "src", "Root.tsx");

if (fs.existsSync(scenesDir)) {
  console.error(`Episode already exists: ${scenesDir}`);
  process.exit(1);
}

// Adopt any existing user-dropped folder (e.g. "Fake Paneer" or "fake_paneer") instead of duplicating it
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
fs.mkdirSync(scenesDir, { recursive: true });

fs.writeFileSync(
  path.join(publicDir, "DROP_ASSETS_HERE.txt"),
  `Episode: ${slug} (style: ${styleId}, fps: ${fps})\n\n` +
    `1. Drop voiceover.mp3 into public/${slug}/ (keep shared BGMs inside public/bgm/ + src/engine/audio/bgmMap.ts)\n` +
    `2. Extract fast-seek proxy B-roll clips into public/${slug}/clips/:\n` +
    `   node scripts/slice-broll.js public/${slug}/raw.mp4 12.0 3.5 public/${slug}/clips/cut1.mp4\n` +
    `3. Auto-detect exact speech caption timestamps:\n` +
    `   npm run transcribe public/${slug}/voiceover.mp3 -- --fps=${fps}\n` +
    `4. Render fast draft preview:\n` +
    `   npm run render -- ${slug} --draft\n` +
    `5. Render full 1080x1920 incremental video:\n` +
    `   npm run render -- ${slug}\n`
);

fs.writeFileSync(
  path.join(scenesDir, "episode.config.json"),
  JSON.stringify(
    {
      slug,
      style: styleId,
      fps,
      compositionId: `${pascal}Short`,
      thumbId: `${pascal}Thumb`,
      outFile: `${slug}.mp4`,
      scenes: [
        { id: 1, name: "Scene1_Hook", start: 0, end: s1Frames - 1 },
        { id: 2, name: "Scene2_Breakdown", start: s1Frames, end: s1Frames + s2Frames - 1 },
        { id: 3, name: "Scene3_VerdictLoop", start: s1Frames + s2Frames, end: totalFrames - 1 },
      ],
    },
    null,
    2
  )
);

fs.writeFileSync(
  path.join(scenesDir, "captionsConfig.ts"),
  `import { CaptionsConfig } from "../../types";\n` +
    `import { EditorialStyleId, getEditorialTheme } from "../../styles/editorialThemes";\n\n` +
    `export const ${prefixUpper}_STYLE: EditorialStyleId = "${styleId}";\n` +
    `export const ${prefixUpper}_FPS = ${fps};\n` +
    `export const ${prefixUpper}_SCENE1_FRAMES = ${s1Frames};\n` +
    `export const ${prefixUpper}_SCENE2_FRAMES = ${s2Frames};\n` +
    `export const ${prefixUpper}_SCENE3_FRAMES = ${s3Frames};\n` +
    `export const ${prefixUpper}_TOTAL_FRAMES = ${totalFrames};\n\n` +
    `const theme = getEditorialTheme(${prefixUpper}_STYLE);\n\n` +
    `export const ${prefixUpper}_CAPTIONS_CONFIG: CaptionsConfig = {\n` +
    `  enabled: true,\n` +
    `  highlightColor: theme.highlightColor,\n` +
    `  textColor: theme.textColor,\n` +
    `  backgroundColor: "transparent",\n` +
    `  fontSize: 48,\n` +
    `  position: "bottom",\n` +
    `  safeZoneBottom: 440,\n` +
    `  maxWidth: 820,\n` +
    `};\n`
);

// Scene 1: Scroll-stopping Hook
fs.writeFileSync(
  path.join(scenesDir, "Scene1_Hook.tsx"),
  `import React from "react";\n` +
    `import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";\n` +
    `import { DynamicCaptions, TimedCaptionPhrase } from "../../components/DynamicCaptions";\n` +
    `import { EditorialSceneShell } from "../../components/EditorialSceneShell";\n` +
    `import { HookPunchOverlay } from "../../components/RetentionPolish";\n` +
    `import { antonFont, bebasFont } from "../../components/paper/fonts";\n` +
    `import { getEditorialTheme } from "../../styles/editorialThemes";\n` +
    `import { ${prefixUpper}_CAPTIONS_CONFIG, ${prefixUpper}_STYLE, ${prefixUpper}_TOTAL_FRAMES } from "./captionsConfig";\n\n` +
    `export const Scene1_Hook: React.FC = () => {\n` +
    `  const frame = useCurrentFrame();\n` +
    `  const { fps } = useVideoConfig();\n` +
    `  const theme = getEditorialTheme(${prefixUpper}_STYLE);\n\n` +
    `  const slam = spring({ frame, fps, config: { damping: 12, stiffness: 220 } });\n` +
    `  const sweepWidth = interpolate(frame, [10, 28], [0, 100], {\n` +
    `    extrapolateLeft: "clamp",\n` +
    `    extrapolateRight: "clamp",\n` +
    `  });\n\n` +
    `  const phrases: TimedCaptionPhrase[] = [\n` +
    `    {\n` +
    `      startFrame: 6,\n` +
    `      endFrame: Math.round(fps * 4.5),\n` +
    `      words: [\n` +
    `        { text: "${title.split(" ")[0] || "NOBODY"}", highlight: true, color: "gold", startFrame: 6, endFrame: Math.round(fps * 1.8) },\n` +
    `        { text: "NOTICED THIS SECRET", startFrame: Math.round(fps * 1.8), endFrame: Math.round(fps * 4.5) },\n` +
    `      ],\n` +
    `    },\n` +
    `    {\n` +
    `      startFrame: Math.round(fps * 4.5),\n` +
    `      endFrame: Math.round(fps * 8.8),\n` +
    `      words: [\n` +
    `        { text: "UNTIL", startFrame: Math.round(fps * 4.5), endFrame: Math.round(fps * 6.0) },\n` +
    `        { text: "WE CHECKED CLOSELY", highlight: true, color: "crimson", startFrame: Math.round(fps * 6.0), endFrame: Math.round(fps * 8.8) },\n` +
    `      ],\n` +
    `    },\n` +
    `  ];\n\n` +
    `  return (\n` +
    `    <HookPunchOverlay hookText="WAIT FOR THIS" accentColor={theme.highlightColor}>\n` +
    `      <EditorialSceneShell styleId={${prefixUpper}_STYLE} globalFrame={frame} totalFrames={${prefixUpper}_TOTAL_FRAMES}>\n` +
    `        <div\n` +
    `          style={{\n` +
    `            position: "absolute",\n` +
    `            top: 250,\n` +
    `            bottom: 540,\n` +
    `            left: 52,\n` +
    `            right: 164,\n` +
    `            display: "flex",\n` +
    `            flexDirection: "column",\n` +
    `            alignItems: "center",\n` +
    `            justifyContent: "center",\n` +
    `            gap: 28,\n` +
    `            zIndex: 20,\n` +
    `          }}\n` +
    `        >\n` +
    `          <div\n` +
    `            style={{\n` +
    `              fontFamily: bebasFont,\n` +
    `              fontSize: 36,\n` +
    `              letterSpacing: "6px",\n` +
    `              color: theme.accentSecondary,\n` +
    `              textTransform: "uppercase",\n` +
    `            }}\n` +
    `          >\n` +
    `            CASE FILE // 01\n` +
    `          </div>\n` +
    `          <div\n` +
    `            style={{\n` +
    `              fontFamily: antonFont,\n` +
    `              fontSize: 108,\n` +
    `              lineHeight: 0.96,\n` +
    `              color: theme.textColor,\n` +
    `              textAlign: "center",\n` +
    `              textTransform: "uppercase",\n` +
    `              scale: interpolate(slam, [0, 1], [1.18, 1]),\n` +
    `              textShadow: "0 12px 28px rgba(0,0,0,0.9)",\n` +
    `            }}\n` +
    `          >\n` +
    `            ${title}\n` +
    `          </div>\n` +
    `          {/* Editorial highlighter streak (no rounded UI box) */}\n` +
    `          <div\n` +
    `            style={{\n` +
    `              position: "relative",\n` +
    `              padding: "10px 30px",\n` +
    `              backgroundColor: theme.paperColor,\n` +
    `              borderLeft: \`10px solid \${theme.accentPrimary}\`,\n` +
    `              rotate: "-2deg",\n` +
    `              boxShadow: "0 18px 34px rgba(0,0,0,0.85)",\n` +
    `            }}\n` +
    `          >\n` +
    `            <div\n` +
    `              style={{\n` +
    `                position: "absolute",\n` +
    `                inset: 0,\n` +
    `                width: \`\${sweepWidth}%\`,\n` +
    `                backgroundColor: \`\${theme.highlightColor}40\`,\n` +
    `              }}\n` +
    `            />\n` +
    `            <span\n` +
    `              style={{\n` +
    `                position: "relative",\n` +
    `                fontFamily: antonFont,\n` +
    `                fontSize: 48,\n` +
    `                letterSpacing: "3px",\n` +
    `                color: "#0D0D10",\n` +
    `                textTransform: "uppercase",\n` +
    `              }}\n` +
    `            >\n` +
    `              THE HIDDEN TRUTH\n` +
    `            </span>\n` +
    `          </div>\n` +
    `        </div>\n` +
    `        <DynamicCaptions phrases={phrases} captionsConfig={${prefixUpper}_CAPTIONS_CONFIG} safeZoneMode="paperShorts" />\n` +
    `      </EditorialSceneShell>\n` +
    `    </HookPunchOverlay>\n` +
    `  );\n` +
    `};\n`
);

// Scene 2: Evidence / Breakdown
fs.writeFileSync(
  path.join(scenesDir, "Scene2_Breakdown.tsx"),
  `import React from "react";\n` +
    `import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";\n` +
    `import { DynamicCaptions, TimedCaptionPhrase } from "../../components/DynamicCaptions";\n` +
    `import { EditorialSceneShell } from "../../components/EditorialSceneShell";\n` +
    `import { antonFont, bebasFont, montserratFont } from "../../components/paper/fonts";\n` +
    `import { getEditorialTheme } from "../../styles/editorialThemes";\n` +
    `import {\n` +
    `  ${prefixUpper}_CAPTIONS_CONFIG,\n` +
    `  ${prefixUpper}_SCENE1_FRAMES,\n` +
    `  ${prefixUpper}_STYLE,\n` +
    `  ${prefixUpper}_TOTAL_FRAMES,\n` +
    `} from "./captionsConfig";\n\n` +
    `export const Scene2_Breakdown: React.FC = () => {\n` +
    `  const frame = useCurrentFrame();\n` +
    `  const { fps } = useVideoConfig();\n` +
    `  const theme = getEditorialTheme(${prefixUpper}_STYLE);\n` +
    `  const cardIn = spring({ frame: frame - 4, fps, config: { damping: 14, stiffness: 180 } });\n\n` +
    `  const phrases: TimedCaptionPhrase[] = [\n` +
    `    {\n` +
    `      startFrame: 6,\n` +
    `      endFrame: Math.round(fps * 6),\n` +
    `      words: [\n` +
    `        { text: "HERE IS", startFrame: 6, endFrame: Math.round(fps * 2.5) },\n` +
    `        { text: "WHAT ACTUALLY HAPPENED", highlight: true, color: "emerald", startFrame: Math.round(fps * 2.5), endFrame: Math.round(fps * 6) },\n` +
    `      ],\n` +
    `    },\n` +
    `    {\n` +
    `      startFrame: Math.round(fps * 6),\n` +
    `      endFrame: Math.round(fps * 11.8),\n` +
    `      words: [\n` +
    `        { text: "EVERY DETAIL", highlight: true, color: "gold", startFrame: Math.round(fps * 6), endFrame: Math.round(fps * 9) },\n` +
    `        { text: "WAS PLANNED", startFrame: Math.round(fps * 9), endFrame: Math.round(fps * 11.8) },\n` +
    `      ],\n` +
    `    },\n` +
    `  ];\n\n` +
    `  return (\n` +
    `    <EditorialSceneShell\n` +
    `      styleId={${prefixUpper}_STYLE}\n` +
    `      accentColor={theme.accentSecondary}\n` +
    `      globalFrame={${prefixUpper}_SCENE1_FRAMES + frame}\n` +
    `      totalFrames={${prefixUpper}_TOTAL_FRAMES}\n` +
    `    >\n` +
    `      <div\n` +
    `        style={{\n` +
    `          position: "absolute",\n` +
    `          top: 250,\n` +
    `          bottom: 540,\n` +
    `          left: 48,\n` +
    `          right: 164,\n` +
    `          display: "flex",\n` +
    `          flexDirection: "column",\n` +
    `          alignItems: "center",\n` +
    `          justifyContent: "center",\n` +
    `          gap: 32,\n` +
    `          zIndex: 20,\n` +
    `        }}\n` +
    `      >\n` +
    `        <div style={{ fontFamily: bebasFont, fontSize: 38, letterSpacing: "5px", color: theme.highlightColor }}>\n` +
    `          THE REAL REASON\n` +
    `        </div>\n` +
    `        <div\n` +
    `          style={{\n` +
    `            width: "100%",\n` +
    `            padding: "36px 34px",\n` +
    `            backgroundColor: theme.paperColor,\n` +
    `            border: "5px solid #0D0D10",\n` +
    `            rotate: "1.4deg",\n` +
    `            scale: interpolate(cardIn, [0, 1], [0.85, 1]),\n` +
    `            boxShadow: "0 24px 40px rgba(0,0,0,0.88)",\n` +
    `          }}\n` +
    `        >\n` +
    `          <div style={{ fontFamily: antonFont, fontSize: 58, lineHeight: 1.05, color: "#0D0D10" }}>\n` +
    `            REPLACE THIS WITH YOUR B-ROLL CLIP OR QUOTE\n` +
    `          </div>\n` +
    `          <div\n` +
    `            style={{\n` +
    `              fontFamily: montserratFont,\n` +
    `              fontWeight: 800,\n` +
    `              fontSize: 24,\n` +
    `              color: theme.accentSecondary,\n` +
    `              marginTop: 14,\n` +
    `              letterSpacing: "2px",\n` +
    `            }}\n` +
    `          >\n` +
    `            STYLE: {${prefixUpper}_STYLE.toUpperCase()}\n` +
    `          </div>\n` +
    `        </div>\n` +
    `      </div>\n` +
    `      <DynamicCaptions phrases={phrases} captionsConfig={${prefixUpper}_CAPTIONS_CONFIG} safeZoneMode="paperShorts" />\n` +
    `    </EditorialSceneShell>\n` +
    `  );\n` +
    `};\n`
);

// Scene 3: Verdict / Vote + Seamless Loop
fs.writeFileSync(
  path.join(scenesDir, "Scene3_VerdictLoop.tsx"),
  `import React from "react";\n` +
    `import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";\n` +
    `import { DynamicCaptions, TimedCaptionPhrase } from "../../components/DynamicCaptions";\n` +
    `import { EditorialSceneShell } from "../../components/EditorialSceneShell";\n` +
    `import { antonFont, bebasFont } from "../../components/paper/fonts";\n` +
    `import { getEditorialTheme } from "../../styles/editorialThemes";\n` +
    `import {\n` +
    `  ${prefixUpper}_CAPTIONS_CONFIG,\n` +
    `  ${prefixUpper}_SCENE1_FRAMES,\n` +
    `  ${prefixUpper}_SCENE2_FRAMES,\n` +
    `  ${prefixUpper}_STYLE,\n` +
    `  ${prefixUpper}_TOTAL_FRAMES,\n` +
    `} from "./captionsConfig";\n\n` +
    `export const Scene3_VerdictLoop: React.FC = () => {\n` +
    `  const frame = useCurrentFrame();\n` +
    `  const { fps } = useVideoConfig();\n` +
    `  const theme = getEditorialTheme(${prefixUpper}_STYLE);\n` +
    `  const splitIn = spring({ frame: frame - 8, fps, config: { damping: 14, stiffness: 180 } });\n\n` +
    `  const phrases: TimedCaptionPhrase[] = [\n` +
    `    {\n` +
    `      startFrame: 6,\n` +
    `      endFrame: Math.round(fps * 8.8),\n` +
    `      words: [\n` +
    `        { text: "WHICH SIDE", startFrame: 6, endFrame: Math.round(fps * 3.5) },\n` +
    `        { text: "ARE YOU ON?", highlight: true, color: "gold", startFrame: Math.round(fps * 3.5), endFrame: Math.round(fps * 6.2) },\n` +
    `        { text: "COMMENT BELOW", highlight: true, color: "crimson", startFrame: Math.round(fps * 6.2), endFrame: Math.round(fps * 8.8) },\n` +
    `      ],\n` +
    `    },\n` +
    `  ];\n\n` +
    `  return (\n` +
    `    <EditorialSceneShell\n` +
    `      styleId={${prefixUpper}_STYLE}\n` +
    `      globalFrame={${prefixUpper}_SCENE1_FRAMES + ${prefixUpper}_SCENE2_FRAMES + frame}\n` +
    `      totalFrames={${prefixUpper}_TOTAL_FRAMES}\n` +
    `    >\n` +
    `      <div\n` +
    `        style={{\n` +
    `          position: "absolute",\n` +
    `          top: 260,\n` +
    `          bottom: 540,\n` +
    `          left: 48,\n` +
    `          right: 164,\n` +
    `          display: "flex",\n` +
    `          flexDirection: "column",\n` +
    `          alignItems: "center",\n` +
    `          justifyContent: "center",\n` +
    `          gap: 28,\n` +
    `          zIndex: 20,\n` +
    `        }}\n` +
    `      >\n` +
    `        <div style={{ fontFamily: antonFont, fontSize: 78, color: theme.textColor, textAlign: "center" }}>\n` +
    `          YOUR VERDICT?\n` +
    `        </div>\n` +
    `        <div style={{ display: "flex", gap: 18, width: "100%", scale: interpolate(splitIn, [0, 1], [0.85, 1]) }}>\n` +
    `          <div style={{ flex: 1, padding: "22px 16px", backgroundColor: theme.paperColor, borderTop: \`8px solid \${theme.accentPrimary}\`, textAlign: "center" }}>\n` +
    `            <div style={{ fontFamily: bebasFont, fontSize: 28, color: theme.accentPrimary }}>OPTION A</div>\n` +
    `            <div style={{ fontFamily: antonFont, fontSize: 44, color: "#0D0D10" }}>GENIUS MOVE</div>\n` +
    `          </div>\n` +
    `          <div style={{ flex: 1, padding: "22px 16px", backgroundColor: theme.paperColor, borderTop: \`8px solid \${theme.accentSecondary}\`, textAlign: "center" }}>\n` +
    `            <div style={{ fontFamily: bebasFont, fontSize: 28, color: theme.accentSecondary }}>OPTION B</div>\n` +
    `            <div style={{ fontFamily: antonFont, fontSize: 44, color: "#0D0D10" }}>BIG MISTAKE</div>\n` +
    `          </div>\n` +
    `        </div>\n` +
    `      </div>\n` +
    `      <DynamicCaptions phrases={phrases} captionsConfig={${prefixUpper}_CAPTIONS_CONFIG} safeZoneMode="paperShorts" />\n` +
    `    </EditorialSceneShell>\n` +
    `  );\n` +
    `};\n`
);

// Master Series composition
fs.writeFileSync(
  path.join(scenesDir, `${pascal}Short.tsx`),
  `import React from "react";\n` +
    `import { Series } from "remotion";\n` +
    `import { SeamlessLoopBridge } from "../../components/RetentionPolish";\n` +
    `import {\n` +
    `  ${prefixUpper}_SCENE1_FRAMES,\n` +
    `  ${prefixUpper}_SCENE2_FRAMES,\n` +
    `  ${prefixUpper}_SCENE3_FRAMES,\n` +
    `  ${prefixUpper}_TOTAL_FRAMES,\n` +
    `} from "./captionsConfig";\n` +
    `import { Scene1_Hook } from "./Scene1_Hook";\n` +
    `import { Scene2_Breakdown } from "./Scene2_Breakdown";\n` +
    `import { Scene3_VerdictLoop } from "./Scene3_VerdictLoop";\n\n` +
    `export const ${pascal}Short: React.FC = () => {\n` +
    `  return (\n` +
    `    <SeamlessLoopBridge totalFrames={${prefixUpper}_TOTAL_FRAMES}>\n` +
    `      <div style={{ width: 1080, height: 1920, backgroundColor: "#05070B", position: "relative" }}>\n` +
    `        <Series>\n` +
    `          <Series.Sequence durationInFrames={${prefixUpper}_SCENE1_FRAMES}>\n` +
    `            <Scene1_Hook />\n` +
    `          </Series.Sequence>\n` +
    `          <Series.Sequence durationInFrames={${prefixUpper}_SCENE2_FRAMES}>\n` +
    `            <Scene2_Breakdown />\n` +
    `          </Series.Sequence>\n` +
    `          <Series.Sequence durationInFrames={${prefixUpper}_SCENE3_FRAMES}>\n` +
    `            <Scene3_VerdictLoop />\n` +
    `          </Series.Sequence>\n` +
    `        </Series>\n` +
    `      </div>\n` +
    `    </SeamlessLoopBridge>\n` +
    `  );\n` +
    `};\n`
);

// Matching Thumb Still
fs.writeFileSync(
  thumbFile,
  `import React from "react";\n` +
    `import { antonFont, bebasFont } from "../components/paper/fonts";\n` +
    `import { getEditorialTheme } from "../styles/editorialThemes";\n` +
    `import { ${prefixUpper}_STYLE } from "../scenes/${slug}/captionsConfig";\n\n` +
    `export const ${pascal}Thumb: React.FC = () => {\n` +
    `  const theme = getEditorialTheme(${prefixUpper}_STYLE);\n` +
    `  return (\n` +
    `    <div\n` +
    `      style={{\n` +
    `        width: 1080,\n` +
    `        height: 1920,\n` +
    `        background: \`radial-gradient(circle at 50% 42%, \${theme.accentPrimary}35 0%, \${theme.bgBase} 68%, #020305 100%)\`,\n` +
    `        display: "flex",\n` +
    `        flexDirection: "column",\n` +
    `        alignItems: "center",\n` +
    `        justifyContent: "center",\n` +
    `        padding: "0 60px",\n` +
    `      }}\n` +
    `    >\n` +
    `      <div style={{ fontFamily: bebasFont, fontSize: 40, letterSpacing: "6px", color: theme.highlightColor }}>\n` +
    `        NOVEL FACTS // {theme.id.toUpperCase()}\n` +
    `      </div>\n` +
    `      <div\n` +
    `        style={{\n` +
    `          fontFamily: antonFont,\n` +
    `          fontSize: 132,\n` +
    `          lineHeight: 0.94,\n` +
    `          color: theme.textColor,\n` +
    `          textAlign: "center",\n` +
    `          marginTop: 24,\n` +
    `          WebkitTextStroke: "8px #05070B",\n` +
    `          paintOrder: "stroke fill",\n` +
    `        }}\n` +
    `      >\n` +
    `        ${title}\n` +
    `      </div>\n` +
    `    </div>\n` +
    `  );\n` +
    `};\n`
);

// Auto-wire into src/Root.tsx cleanly
let rootContent = fs.readFileSync(rootTsx, "utf8");
const importAnchor = "// __AUTO_EPISODE_IMPORTS__";
const compAnchor = "{/* __AUTO_EPISODES__ */}";

if (rootContent.includes(importAnchor) && rootContent.includes(compAnchor)) {
  const newImports =
    `import { ${pascal}Short } from "./scenes/${slug}/${pascal}Short";\n` +
    `import { ${pascal}Thumb } from "./compositions/${pascal}Thumb";\n` +
    `import { ${prefixUpper}_FPS, ${prefixUpper}_TOTAL_FRAMES } from "./scenes/${slug}/captionsConfig";\n` +
    importAnchor;

  const newComps =
    `{/* --- Episode: ${pascal} (${styleId}) --- */}\n` +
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

console.log(`\nScaffolded episode "${slug}" [style=${styleId}, ${fps}fps, ${totalFrames} frames]`);
console.log(`- Fast draft render:  npm run render -- ${slug} --draft`);
console.log(`- Full smart render:  npm run render -- ${slug}`);
