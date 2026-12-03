# Remotion YouTube Video Production Engine

A programmatic YouTube Shorts (`1080x1920`, `9:16`) and horizontal video (`1920x1080`) production engine built with **Remotion + React + TypeScript**. Includes broadcast-grade compositions (`DoomMaskShort`, `LastGtaShort`), native React/SVG paper-cutout components, word-synced viral captions, and an **incremental scene-cached renderer** so small edits take minutes instead of 30+ minutes.

---
After creating a new video - We commit new push with that video name.
---

## 1. Quick Setup on a New PC

### Prerequisites
- **Node.js 18+** (LTS recommended)
- **Git**

*(FFmpeg and headless Chromium are bundled automatically by Remotion during `npm install` — no manual FFmpeg or Chrome setup required.)*

### Clone & Run (3 Commands)
```bash
git clone <your-github-repo-url>
cd Video
npm install
```

Start the interactive Remotion Studio preview:
```bash
npm run dev
```
Open `http://localhost:3000` in your browser to scrub timelines, inspect scenes, and preview audio/captions live.

---

## 2. How It Works (Architecture & Mechanism)

```text
Video/
├── AGENTS.md                   # Video quality, anti-clutter, audio & folder hygiene rules
├── public/                     # Active media assets
│   ├── bgm/                    # Shared background music library (src/engine/audio/bgmMap.ts)
│   ├── sfx/                    # Shared sound effects (src/engine/audio/sfxMap.ts)
│   ├── electric-wire/          # Assets for ElectricWireShort
│   └── gas-geyser/             # Assets for GasGeyserShort
├── src/
│   ├── Root.tsx                # Registers all Remotion <Composition> & <Still> targets
│   ├── engine/                 # Universal 2.5D engine (SceneStage, EditFX, AudioEngine, TopTitle)
│   ├── components/             # Shared UI: DynamicCaptions, RetentionPolish, AudioLayer, paper/ cutouts
│   ├── compositions/           # DoomMaskThumb, LastGtaShort, LastGtaThumb, YouTubeShort
│   └── scenes/<slug>/          # Timed scenes, timeline.ts & episode.config.json per episode
├── scripts/
│   ├── smart-render.js         # Incremental scene-cached renderer (npm run render -- <slug>)
│   ├── tighten-voiceover.js    # Trim any pause > 0.10s + emit Remotion segments (npm run tighten:vo)
│   ├── new-episode.js          # One-command episode + thumbnail scaffold (npm run new:episode)
│   ├── normalize-public.js     # Audit/clean duplicate public/ folders (npm run clean:public)
│   ├── transcribe-captions.js  # Auto speech-burst & caption timing generator (npm run transcribe)
│   ├── slice-broll.js          # Fast-seek short-GOP B-roll proxy slicer (npm run slice:broll)
│   └── measure-audio.js        # Audio duration & pause detector
├── remotion.config.ts          # Default codec (h264), CRF (18), image format (jpeg)
└── out/                        # Final rendered .mp4 / .png outputs (git-ignored)
```

### Rendering Mechanism
- **Standard Remotion Render:** Bundles `src/index.ts`, renders frames across concurrent headless Chromium tabs, mixes audio tracks (`voiceover.mp3` at `100%`, ducked BGM, and frame-synced SFX), and encodes H.264 + AAC `.mp4`.
- **Incremental Scene-Cached Render (`scripts/smart-render.js`):**
  1. Hashes each scene file (`Scene1_HookDeal.tsx` .. `Scene8_MasterstrokeVote.tsx`) together with shared components in `src/components/`.
  2. **Re-renders only modified scenes** as video-only `.mp4` segments inside `.render-cache/doom-mask/` using `--x264-preset=veryfast --concurrency=4 --gl=angle`. Unchanged scenes are reused in `0s`.
  3. Mixes the master audio track (`audio.aac`) in ~5 seconds.
  4. Concatenates cached scene segments and muxes audio into `out/doom-mask-short.mp4` via `ffmpeg -c copy` in ~2 seconds.
  5. Uses `.remotion-tmp/` inside the project folder so `C:\` temp space never runs low.

---

## 3. Step-by-Step Usage

### Preview in Studio
```bash
npm run dev
```

### Fast Incremental Render (`DoomMaskShort`)
Auto-detect changed scenes, render only those, and mux final MP4:
```bash
npm run render:doom
```

Force re-render only specific scene(s) (e.g. Scene 2, or Scenes 2 & 7):
```bash
npm run render -- <slug> --scene=2
npm run render -- <slug> --scene=2,7
```

Force re-render all scenes from scratch:
```bash
npm run render -- <slug> --all
```

Audit or clean duplicate `public/` episode folders:
```bash
npm run clean:public
node scripts/normalize-public.js --fix
```

### Standard Full Render (Any Composition)
```bash
npx remotion render src/index.ts DoomMaskShort out/doom-mask-short.mp4
npx remotion render src/index.ts LastGtaShort out/last-gta.mp4
npx remotion still src/index.ts LastGtaThumb out/last-gta-thumb.png
```

### TypeScript Check
```bash
npm run typecheck
```

---

## 4. Next-Level Workflow Tools

### Auto Speech-Beat & Caption Generator
Measure active speech bursts and output ready-to-use `startFrame` / `endFrame` caption timings:
```bash
npm run transcribe public/doom-mask/voiceover.mp3 -- --fps=60
# With your script lines or GEMINI_API_KEY:
node scripts/transcribe-captions.js public/my-ep/voiceover.mp3 --script=script.txt
node scripts/transcribe-captions.js public/my-ep/voiceover.mp3 --gemini
```

### Pre-Sliced B-Roll Proxies (Faster Seek Rendering)
Extract muted, keyframe-dense (`-g 15`) `1080px` proxy clips so `<OffthreadVideo>` avoids seeking inside large 3-minute trailers:
```bash
npm run slice:broll public/doom-mask/broll-manifest.json
```

### One-Command Episode Generator (`60fps` High-Retention Editing-First)
Scaffold a new `60fps` Short pre-wired with `SceneStage`, `EditFX` HUD primitives (`WordPunch`, `HudBadge`, `CounterPunch`, `WhipCut`, `PunchZoom`, `ImpactFlash`), centralized BGM (`--bgm=`), and seamless loop bridging:
```bash
npm run new:episode fake-paneer -- --title="FAKE PANEER" --bgm=investigativePulse
npm run new:episode topic-slug -- --title="YOUR HOOK" --bgm=rainThriller
```
Each new episode registers `Short` + `Thumb` in [Root.tsx](src/Root.tsx), creates `public/<slug>/` (adopting any existing Space/underscore folder automatically), and sets up `episode.config.json` + `timeline.ts`.

### Fast Incremental Render & `--draft` Preview (Any Episode)
```bash
# Rapid 540x960 draft preview (test pacing & hooks in seconds):
npm run render -- iron-man-secret --draft

# Production 1080x1920 incremental render (only re-renders changed scenes):
npm run render -- iron-man-secret
npm run render -- doom-mask --scene=2
```

