# 2.5D Living Diorama Shorts — 6-Step Operator Runbook

> Live repo root: `D:\Short-Video-Generation-Egnine\` (template alias: `D:\shorts_video\`).
> All new diorama explainers follow `AGENTS.md` (10 Winners Laws + 8 Loser Bans). Legacy `DarkPsychologyShort` episodes in `src/scenes/` and `public/bgm/`, `public/sfx/` remain untouched.

---

## Folder Map

```text
D:\Short-Video-Generation-Egnine\
├── AGENTS.md                           # Global constitution (auto-loaded every session)
├── .agents/skills/
│   ├── 01-script-and-director/         # Script audit + timeline.json + image_prompts.md
│   ├── 02-asset-prep/                  # Chroma removal + edge defringe + asset_manifest.json
│   ├── 03-diorama-animator/            # Shot-by-shot Remotion build + 3-frame contact sheets
│   └── 04-audio-mix-master/            # Voice tighten + 3-act real BGM + foley + final render
├── public/
│   ├── assets/bgm/                     # Real copyright-safe MP3s for diorama shorts (legacy: public/bgm/)
│   ├── assets/sfx/                     # Real foley WAV/MP3s (legacy: public/sfx/)
│   └── <video-name>/                   # voice.wav, voice_tight.wav, words.srt, 2K PNGs, timeline.json, scene_status.json
├── src/
│   ├── components/diorama/             # 11 reusable 2.5D diorama primitives
│   ├── scenes/dioramaRegistry.ts       # Central map pointing ScenePreview -> video registry.ts
│   ├── scenes/<video-name>/            # Hook.tsx, Scene01.tsx ... Outro.tsx + registry.ts
│   └── compositions/
│       ├── ScenePreviewComposition.tsx # Registered as `ScenePreview` (single-scene MP4 previewer)
│       └── <video-name>/               # Full-video composition root + MasterAudioTrack
├── scripts/
│   ├── tighten_voice.py                # FFmpeg silencedetect segment stitcher -> voice_tight.wav
│   ├── prep_assets.py                  # HSV chroma-key + spill suppress + trim + manifest
│   ├── render_scene_preview.mjs        # Renders playable <sceneId>.mp4 + 3-frame _sheet.png
│   ├── update_scene_status.mjs         # Scene state machine CLI (review / approve / status)
│   ├── check_final_gate.mjs            # Hard exit-1 gate before full final render
│   └── render_shot_preview.mjs         # Legacy 3-frame still contact-sheet stitcher
├── .render-cache/<video-name>/previews/# <sceneId>_sheet.png internal QA contact sheets
└── out/
    ├── previews/<video-name>/          # Playable single-scene approval MP4s (<sceneId>.mp4)
    └── <video-name>-final.mp4          # Final 1080x1920, 30fps, H.264, CRF 18 master
```

---

## Locked Production Order (Embedded in System)

1. **Audio First:** Tighten `voice.wav` → `voice_tight.wav` (`48kHz`, `loudnorm`, `TP <= -1.0 dBTP`) + generate exact **Hindi Devanagari** word-level `words.srt` (DP-aligned to your script; zero Urdu drift).
2. **Assets Drop & Prep:** Paste your images/clips into `public/<video-name>/`, then run `python scripts/prep_assets.py <video-name>` → `asset_manifest.json`.
3. **Timeline & Gate Init:** Lock `timeline.json` + `scene_status.json` strictly to `words.srt` and `asset_manifest.json`.
4. **One-Scene-Per-Turn Editing:** `00_hook` → `01_scene` → … → `99_outro` → `FINAL RENDER` (each with playable MP4 preview + `HARD STOP`).

---

## Step 1 — Tighten Voice & Generate Devanagari `words.srt` (`04-audio-mix-master` Phase A)

Record/save raw narration at `public/<video-name>/voice.wav` (kept untouched), then tighten:

```powershell
python scripts/tighten_voice.py <video-name> --atempo 1.03 --silence-db -38 --max-gap 0.14 --highpass-hz 80 --loudnorm-lufs -15 --sample-rate 48000
```

*(Supports `--split-sec`, `--atempo-part2`, `--split-gap`, `--part2-highshelf-db`, and `--allow-fast` when halves need matched pacing/brightness.)*

Then transcribe `voice_tight.wav` via local Whisper and **DP-align your exact Hindi Devanagari script** into `public/<video-name>/words.srt` (`scripts/prepare_audio.py` `dp_align_words`), verifying zero Urdu/stray-script characters and zero `< 40ms` bunched cues.

---

## Step 2 — Drop Images/Clips & Run Asset Prep (`02-asset-prep`)

Generate or copy your Layer A (`bg_*.png`), Layer B (`prop_*_raw.png` on `#00FF00`), Layer C pairs, and optional Layer D `.mp4` clips into `public/<video-name>/`, then run:

```powershell
python scripts/prep_assets.py <video-name>
```

Check `public/<video-name>/asset_manifest.json` — fix any missing or `< 720px` short-edge errors before coding any scene.

---

## Step 3 — Script Audit, Director Timeline & State Machine (`01-script-and-director`)

Once `voice_tight.wav`, Hindi `words.srt`, and `asset_manifest.json` are ready, generate/lock:
- `public/<video-name>/timeline.json` (`"timingLocked": true` mapped directly to `words.srt`)
- `public/<video-name>/scene_status.json` (`00_hook` → `01_scene` → … → `99_outro`, all `"pending"`, `"finalRenderUnlocked": false`)
- *(Optional)* `public/<video-name>/image_prompts.md` if generating fresh 2K layers before Step 2.

---

## Step 4 — One-Scene-Per-Turn Build & Approval Gate (`03-diorama-animator`)

Every Short is built strictly **ONE scene per turn**:
`00_hook` -> `01_scene` -> `02_scene` -> ... -> `NN_scene` -> `99_outro` -> `FINAL RENDER`.

Start with:

```text
Follow .agents/skills/03-diorama-animator/SKILL.md.
Read public/<video-name>/scene_status.json and build ONLY the current active scene.
Render out/previews/<video-name>/<sceneId>.mp4 + contact sheet, mark in_review, and HARD STOP.
```

Preview files generated per scene:
- **Playable MP4 (watch with audio):** `out/previews/<video-name>/<sceneId>.mp4`
- **3-frame QA contact sheet:** `.render-cache/<video-name>/previews/<sceneId>_sheet.png`

Your chat commands after watching each preview MP4:

| Reply | What Happens |
| --- | --- |
| `approve` (or `ok`, `good`, `next`) | Marks current scene `approved`, advances `currentSceneId`, builds ONLY the next scene, renders its MP4, marks `in_review`, and **HARD STOPs** |
| `fix: <feedback>` | Edits ONLY the current `in_review` scene, re-renders its MP4 preview, increments `revisions`, keeps `in_review`, and **HARD STOPs** |
| `redo: <new idea>` | Rewrites ONLY the current `in_review` scene from scratch (updating `timeline.json` if needed), re-renders preview MP4, keeps `in_review`, and **HARD STOPs** |
| `render final` *(after `99_outro` approved)* | Runs `check_final_gate.mjs`, typechecks, and renders `out/<video-name>-final.mp4` |

Manual CLI helpers anytime:

```powershell
node scripts/render_scene_preview.mjs <video-name> <sceneId>
node scripts/update_scene_status.mjs <video-name> status
node scripts/update_scene_status.mjs <video-name> review <sceneId>
node scripts/update_scene_status.mjs <video-name> approve <sceneId>
```

---

## Step 5 — 3-Act Real BGM + Diegetic Foley Mix (`04-audio-mix-master` Phase B)

Place real copyright-safe MP3s in `public/assets/bgm/` (e.g., `curiosity.mp3`, `tension.mp3`, `relief.mp3` — or use verified real MP3s in `public/bgm/`) and foley in `public/assets/sfx/` (or `public/sfx/`):

- Voice (`voice_tight.wav`): **`1.0`**
- 3-Act BGM crossfade (`0.8s` overlap, `startOffsetSec` to skip silent intros): **`0.10–0.13`**
- Diegetic foley SFX cues from `timeline.json`: **`0.14–0.22`** (any transition air low-passed `<= 1200 Hz`, `<= 0.14`)
- Every AI `.mp4` clip: **`volume={0}`**

---

## Step 6 — Approval Gate Check, Typecheck & Final `1080×1920` Master Render

Final render is **blocked** until every scene (`00_hook` through `99_outro`) is approved and `finalRenderUnlocked: true`:

```powershell
node scripts/check_final_gate.mjs <video-name>
npx tsc --noEmit
npx remotion render src/index.ts <CompositionId> out/<video-name>-final.mp4 --codec=h264 --crf=18 --pixel-format=yuv420p --fps=30
```

Verify `out/<video-name>-final.mp4` (`1080×1920`, `30fps`, `80–125s`, clean looping symmetry back to Frame 0, zero dead air, zero clipping) before uploading to YouTube Studio.

*(For legacy `DarkPsychologyShort` episodes in `src/scenes/<slug>/`, continue using `node scripts/smart-render.js <slug>`.)*
