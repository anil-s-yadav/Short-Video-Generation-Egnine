# Remotion YouTube Shorts Video Production Engine

A high-retention YouTube Shorts (`1080×1920`, `9:16`, **`30fps` default** or optional `--fps=60`) and horizontal (`1920×1080`) production engine built with **Remotion + React + TypeScript + Python/FFmpeg**. Includes adaptive multi-PC hardware scaling (`h264_nvenc` / `h264_qsv` / `h264_amf` / `h264_videotoolbox` / `libx264`), JSON-driven dark-psychology templates (`DarkPsychologyShort`), YouTube Home-screen safe thumbnails (`ViralThumbnail`), `script.txt` DP Whisper audio alignment, and **multi-part chunked scene caching**.

---
> After creating or updating a video, commit cleanly to `main` with the video's composition name.
---

## 1. Quick Setup on Any New PC

### Prerequisites
- **Node.js 18+** (LTS recommended) and **Git**
- **Python 3.10+** (for `prepare_clips.py` & `prepare_audio.py` Whisper/FFmpeg pipelines)

### Install & Calibrate Hardware (~2 min once per PC)
```bash
git clone https://github.com/anil-s-yadav/Video-Generation_Egnine.git
cd Video-Generation_Egnine
npm install
pip install faster-whisper av numpy pillow imageio-ffmpeg
npm run hw -- --refresh
```
- `imageio-ffmpeg` installs a static full-filter FFmpeg binary automatically without OS admin rights (if system `ffmpeg` is already installed via PATH / WinGet / Homebrew, `media-tools.js` prefers it automatically).
- `npm run hw` benchmarks and caches CPU concurrency, RAM allocation, GPU encoders, CUDA/CPU Whisper settings, and ANGLE acceleration per machine inside `.remotion-tmp/hw-profile.json`.

### Interactive Remotion Studio Preview
```bash
npm run dev
```

---

## 2. Architecture & Directory Map

```text
shorts_Video/
├── AGENTS.md                        # Locked Shorts rules, safe zones, audio/loop standards
├── public/                          # Runtime media assets ONLY
│   ├── bgm/                         # Shared BGM library (src/engine/audio/bgmMap.ts)
│   ├── sfx/                         # Shared sound effects (src/engine/audio/sfxMap.ts)
│   └── <slug>/                      # Active vo_master.wav + processed clips/
├── raw-assets/                      # Git-ignored unedited source MP4s, raw audio & script.txt
├── src/
│   ├── Root.tsx                     # Composition & Still registry
│   ├── data/<slug>_timeline.json    # Synced words, scenes, punchSteps, overlays, BGM switches
│   ├── engine/
│   │   ├── DarkPsychologyShort.tsx  # Reusable JSON-driven Shorts engine + safe captions
│   │   ├── ViralThumbnail.tsx       # YouTube Home-screen shelf-safe thumbnail generator
│   │   ├── SceneStage.tsx / EditFX.tsx
│   │   └── audio/                   # AudioEngine, bgmMap, sfxMap, trimPauses
│   └── scenes/<slug>/               # Episode wrappers, config (episode.config.json), Thumb
├── scripts/
│   ├── build-short.js               # 1-command Short builder (npm run build:short <slug>)
│   ├── prepare_clips.py             # Parallel QSV/NVENC/AMF/x264 clip prep (npm run prepare:clips)
│   ├── prepare_audio.py             # Pause tighten + -14 LUFS + 0ms loop + script.txt sync
│   ├── smart-render.js              # Multi-part incremental cache renderer (npm run render)
│   ├── new-episode.js               # Custom JSX episode scaffold (npm run new:episode)
│   ├── normalize-public.js          # Enforce kebab-case folders & hygiene (npm run clean:public)
│   └── lib/                         # chunk-cache-engine.js, fast-render-optimizer.js, media-tools.js
├── remotion.config.ts               # h264, 12M videoBitrate, jpeg 90, hardwareAcceleration=if-possible
└── out/                             # Final renders & out/parts/<slug>/ clips (git-ignored)
```

---

## 3. Fast Turnaround Workflow (< 20 min per Short)

### Step A — Drop Assets
Create `public/<slug>/` with:
- `voiceover.mp3` (or `vo.mp3`)
- Raw video clips (`01_...mp4`, `02_...mp4`, ...)
- **`script.txt`**: Exact final Devanagari / Hindi lines (1 sentence per clip; optional `[red:word]` or `[gold:word]` highlight tags)

### Step B — Build Everything in One Command (`30fps` Default)
```bash
npm run build:short <slug> -- --qa=0 --thumb --render
```
Or run individual stages with custom tuning:
```bash
python scripts/prepare_clips.py <slug> --fps=30 --speed=1.15
python scripts/prepare_audio.py <slug> --fps=30
```
Wait-free inspection before full render:
```bash
npm run render -- <slug> --qa=0,150,420 --qa-only --thumb
```

### Step C — Multi-Part Incremental Re-Rendering & Code-Only Git
Every scene in `episode.config.json` hashes independently into `.render-cache/<slug>-<mode>/`. **Never run raw `npx remotion render/still`.**
- **Code-Only Git Sync:** Episode media (`public/*/clips/`, `public/*/vo_master.wav`, `raw-assets/`, `.render-cache/`, `out/`) stays local/Drive-synced and is git-ignored. Only `src/`, `scripts/`, `public/bgm/`, and `public/sfx/` are tracked in Git (~25 MB total), keeping `git pull` between Home and Office PCs under 2 seconds.
- **Reclaim Local Disk Space:** After publishing a video, clean its chunk cache via `npm run clean:episode <slug>` (or `--all-caches`).

```bash
# Inspect cached vs dirty parts without rendering:
npm run render -- <slug> --status

# Re-render ONLY edited parts and stitch into out/<outFile> + out/parts/<slug>/:
npm run render -- <slug>

# Force specific part(s) or re-mix audio only:
npm run render -- <slug> --part=5
npm run render -- <slug> --part=2,8
npm run render -- <slug> --from-part=4
npm run render -- <slug> --audio

# Fast draft (540x960) + thumbnail + QA stills:
npm run render -- <slug> --draft --thumb --qa=0

# Headless VM / software GPU fallback:
npm run render -- <slug> --sw
```

---

## 4. Locked Standards Summary

- **Resolution & FPS:** `1080×1920`, **`30fps` default** (`--fps=60` optional when explicitly needed).
- **Audio & Seamless Loop:** Trim internal pauses `>0.12s` down to `~0.08s`, normalize to `-14 LUFS`, switch BGM around the narrative pivot (`suspenseMystery → darkControlBeat`), and hard-cut at EOF (`0ms` gap) right on the closing loop word.
- **Mobile Player Safe Zone:** Kinetic Devanagari captions at `Y = 66%` (`left/right = 140px`), 2-step `punchSteps` (`1.08 → 1.15`) on long holds (`>= 4.2s`), and `share-arrow` inward at `right: 195px, top: 58%`.
- **YouTube Home-Screen Safe Thumbnails (`ViralThumbnail` `feedSafe=true`):** Zero top rounded pills (`liveBadge` disabled by default), zero text in the bottom `28%` (`y >= 1380px` behind YouTube's white title), giant stroked headline at `topOffsetPx = 248`, and mid-frame focal reticle/arrow inside `y = 520..1280px`.
- **Checks & Hygiene:**
  ```bash
  npm run typecheck
  npm run clean:public
  ```
