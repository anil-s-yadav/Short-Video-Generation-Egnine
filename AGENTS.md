# 2.5D Living Diorama YouTube Shorts — Global Production Constitution (`AGENTS.md`)

> Mandatory rules loaded on every session in `D:\Short-Video-Generation-Egnine\` (template root alias: `D:\shorts_video\`).
> Modeled on the winning retention, photorealistic materiality, and audio mechanics of **Meanwhile Mayank** and **TUBEGENIX** — with strict engineering guardrails against flat SVG clipart, PowerPoint slides, dead Frame 0s, repetitive whoosh spam, and dry summary scripts.
>
> **NON-DESTRUCTIVE GUARANTEE:** Never delete, rename, or break existing folders in `public/` (`bgm/`, `sfx/`, `airplane-hole-myth/`, `doom-mask/`, `electric-wire/`, `fake-paneer/`, `fraud-call/`, `gas-geyser/`, `ignore-person-video/`, `leave-people-psycology/`, `overcharging-phone/`, `real-value-psychology/`, `reheated-cooking-oil/`, `the-painkiller-trap/`, `winter-morning-walk/`, `180rs-chicken-thali/`, `last-gta/`), existing `.agents/skills/`, or existing registered Remotion compositions in `src/Root.tsx`.

<<<<<<< HEAD
## 0. Cross-PC Fast-Turnaround Workflow (< 20 min Total)
- **Include `script.txt` with every new drop:** Drop your exact final Hindi Devanagari script (`script.txt`, 1 sentence per scene/beat; optional `[red:word]` / `[gold:word]` tags) alongside `voiceover.mp3` and clips inside `public/<slug>/`. This avoids broken Whisper guesses and aligns captions in seconds.
- **Reusable JSON Template + Parallel Hardware Scripts (`npm run build:short <slug>`):**
  - Prefer `src/engine/DarkPsychologyShort.tsx` (`<DarkPsychologyShort timeline={...} />`) driven by `src/data/<slug>_timeline.json` over writing 10+ boilerplate per-scene `.tsx` files unless a beat needs custom one-off graphics.
  - Pre-process clips cleanly in parallel using `scripts/prepare_clips.py <slug> --fps=30` (auto-detects `h264_nvenc` / `h264_qsv` / `h264_amf` / `h264_videotoolbox` / `libx264` across CPUs) and prep/align voiceover via `scripts/prepare_audio.py <slug> --fps=30`.
  - Hardware capability check on any PC: `npm run hw` (`scripts/lib/media-tools.js` calibrates concurrency, RAM caches, GPU acceleration, and full system FFmpeg once per machine). Use `--sw` if a headless/VM machine lacks GPU ANGLE support.
- **Locked Hook Length (8–10s):** From the next video onward, ALWAYS build the opening hook clip/sequence to be **`8–10` seconds long** (for preview approvals and episode opening structure).
- **Locked Dark-Psychology Retention Template (`RealValuePsychologyShort` Standard):**
  - **0:00–0:14 Hook Rhythm:** Open immediately on visual metaphor (light/contrast pulling figures) + fast `<=3s` scene cuts. Auto-apply 2-step `punchSteps` (`1.08 → 1.15`) on any long hold (`>=4.2s`) so pacing never drags.
  - **2D Contrast Overlays:** Use `split-labels` (`❌` red vs `✅` gold) over visual brain/choice moments, top-center white/gold `pill` badges for effect names, rotated `stamp` (`FAIL ❌`) + 3f camera shake, and place `share-arrow` at **`right: 195px`, `top: 58%`** aiming rightward cleanly clear of YouTube's action rail.
  - **Safe-Zone Kinetic Captions & Audio:** Place bold white Devanagari captions (`Y = 66%`, `left/right = 140px`, `#FF2A2A` / `#FFD700` impact words), switch BGM around the narrative pivot (`suspenseMystery → darkControlBeat`), and hard-cut cleanly on the final word (`0ms` gap).
=======
---
>>>>>>> 3a8c9ac5691646b8fb375fda16290d209d260d37

## 0. STRICT TURN-LOCKED APPROVAL PROTOCOL (TOP PRIORITY)

### Locked End-to-End Pipeline Order (Never Skip Ahead)
1. **Audio First (Mandatory Gate #1):** Tighten `public/<video-name>/voice.wav` → `voice_tight.wav` (`scripts/tighten_voice.py`, `48kHz`, `loudnorm`, `TP <= -1.0 dBTP`, keeping `voice.wav` untouched) **AND** generate exact Hindi Devanagari word-level `public/<video-name>/words.srt` (DP-aligned onto the user's exact Hindi script — **never Urdu/Arabic script drift**, zero `<short pause>` tags, zero bunched `< 40ms` cues).
2. **Assets Drop & Prep (Mandatory Gate #2):** Wait for the user to paste images/clips into `public/<video-name>/`, then run `python scripts/prep_assets.py <video-name>` to chroma-key props and generate `asset_manifest.json`.
3. **Locked Director Files:** Generate/lock `timeline.json` and `scene_status.json` strictly from `words.srt` + `asset_manifest.json` (never build any scene with unlocked placeholder timing).
4. **Sequential Scene-by-Scene Editing & Approval Gate:**
   **`00_hook` -> `01_scene` -> `02_scene` -> ... -> `NN_scene` -> `99_outro` -> `FINAL RENDER`.**

- **NEVER START EDITING SCENES** until `voice_tight.wav`, verified Hindi Devanagari `words.srt`, prepped assets (`asset_manifest.json`), `timeline.json`, and `scene_status.json` ALL exist.

- **NEVER GENERATE MULTIPLE SCENES IN ONE TURN:**
  - On any build request, read `public/<video-name>/scene_status.json` FIRST.
  - You are **strictly forbidden** from creating, editing, or scaffolding `Scene02.tsx` (or any later scene) while `00_hook` or `01_scene` is still `"pending"` or `"in_review"`.
  - Build or revise **AT MOST ONE SCENE PER TURN**.

- **EXACT PER-SCENE EXECUTION LOOP:**
  1. Build **ONLY** the active scene file inside `src/scenes/<video-name>/` (`Hook.tsx`, `Scene01.tsx`, ..., `Outro.tsx`) and register it in `src/scenes/<video-name>/registry.ts` (linked once from `src/scenes/dioramaRegistry.ts`) so unbuilt future scenes never break `npx tsc --noEmit`.
  2. Run `node scripts/render_scene_preview.mjs <video-name> <sceneId>` which outputs **BOTH**:
     - `.render-cache/<video-name>/previews/<sceneId>_sheet.png` (3-frame contact sheet for self-QA against the 8 Loser Bans)
     - `out/previews/<video-name>/<sceneId>.mp4` (playable `1080×1920` `30fps` MP4 with exact synced `voice_tight.wav` slice, BGM act, and SFX cues)
  3. Run `node scripts/update_scene_status.mjs <video-name> review <sceneId>` -> sets ONLY that scene to `"in_review"` and increments `revisions`.
  4. Output a concise review card containing:
     - Scene ID & duration (`startSec -> endSec`)
     - Spoken Hindi line covered
     - Exact clickable `file:///` link to `out/previews/<video-name>/<sceneId>.mp4`
     - Progress (e.g., `Scene 2 of 14 — awaiting your review`)
  5. **HARD STOP.** End your turn immediately and wait for the user's reply (`approve` / `fix: ...` / `redo: ...`). Do **NOT** start the next scene automatically.

- **USER COMMAND HANDLING:**
  - **`approve` (or `ok`, `good`, `next`):** Run `node scripts/update_scene_status.mjs <video-name> approve <sceneId>`, advance `currentSceneId` to the next `"pending"` scene, build **ONLY** that single next scene, render its MP4 preview, mark it `"in_review"`, and **HARD STOP** again.
  - **`fix: <feedback>` (or change notes):** Edit **ONLY** the current `"in_review"` scene file, re-render `out/previews/<video-name>/<sceneId>.mp4`, re-run `update_scene_status.mjs <video-name> review <sceneId>` (keeping status `"in_review"`), and **HARD STOP**.
  - **`redo: <new idea>`:** Rewrite **ONLY** the current `"in_review"` scene from scratch (updating its `timeline.json` entry if needed), re-render its preview MP4, keep status `"in_review"`, and **HARD STOP**.
  - **Approving `99_outro`:** Sets `99_outro` to `"approved"` and `"finalRenderUnlocked": true`. Do **NOT** auto-render the full video — print the full approved checklist (`00_hook` through `99_outro`) and ask the user to confirm `render final` (or request tweaks to any scene ID). Final renders MUST pass `node scripts/check_final_gate.mjs <video-name>` first.

---

## 1. Locked Directory Contract

| Role | Path (Live Root: `D:\Short-Video-Generation-Egnine\`) |
| --- | --- |
| Project root | `D:\Short-Video-Generation-Egnine\` (referred to as `D:\shorts_video\` in older runbooks) |
| Per-video assets (`voice.wav`, `voice_tight.wav`, `words.srt`, 2K PNG layers, max 2–3 optional Flow `.mp4` clips, `timeline.json`, `scene_status.json`, `image_prompts.md`, `asset_manifest.json`) | `public/<video-name>/` |
| Shared BGM library (real copyright-safe MP3s only — never synthesized loops) | `public/assets/bgm/` *(legacy existing tracks preserved untouched in `public/bgm/` via `src/engine/audio/bgmMap.ts`)* |
| Shared SFX library (real foley WAV/MP3s) | `public/assets/sfx/` *(legacy existing foley preserved untouched in `public/sfx/`)* |
| Reusable 2.5D diorama primitives | `src/components/diorama/` |
| Per-video isolated scene files + incremental `registry.ts` | `src/scenes/<video-name>/` (`Hook.tsx`, `Scene01.tsx` … `Outro.tsx`, `registry.ts`) |
| Central diorama registry & single-scene preview harness | `src/scenes/dioramaRegistry.ts`, `src/compositions/ScenePreviewComposition.tsx` (`ScenePreview`) |
| Per-video composition root & timeline config | `src/compositions/<video-name>/` *(legacy episodes remain intact in `src/scenes/<slug>/`)* |
| Shot preview 3-frame contact sheets (`start`, `mid`, `end`) | `.render-cache/<video-name>/previews/<sceneId>_sheet.png` |
| Playable single-scene approval MP4 previews | `out/previews/<video-name>/<sceneId>.mp4` |
| Final `1080×1920` renders | `out/<video-name>-final.mp4` |

**Code-Only Git Hygiene:** Keep `.gitignore` exclusions respected — never force-commit per-episode `.mp4`/`.wav`/`.mp3`/`.png`/`.jpg`, `raw-assets/`, `.render-cache/`, or `out/`. Commit only `src/`, `scripts/`, `.agents/`, `src/data/*.json`, docs, and shared BGM/SFX libraries.

---

## 2. The 10 Winners Laws (Mandatory)

1. **LAW 1 — LIVING 2.5D DIORAMA (80–85% LAYERED 2K PNGs):**
   Build scenes from separate photorealistic 2K PNG layers:
   - **Layer A:** Clean empty background plate (`9:16`, zero foreground actors)
   - **Layer B:** Isolated transparent hero props & limbs (`#00FF00` chroma stripped cleanly via `scripts/prep_assets.py`)
   - **Layer C:** Locked Before/After reference state pairs (ON/OFF, glowing/ash, open/closed)
   Reserve AI video clips (`.mp4`) strictly for **15–20% organic fluid motion** (flames, curling smoke, subtle human blinking). Always apply `scale >= 1.08` crop and `volume={0}` on every `.mp4` clip.

2. **LAW 2 — BRIGHT / HIGH-CONTRAST KINETIC FRAME 0 (NO STATIC 0–2s):**
   Frame 0 MUST open mid-action with an unmistakable, high-contrast focal object centered in `9:16` (bright Indian daylight, warm lit domestic interior, or blazing high-contrast light anchor). **NEVER hold a static establishing shot during `0.0s–2.0s`:**
   - Trigger unmistakable **opening motion within the first `1.0s`** — either a brisk dynamic zoom/whip-pan (`>= 18–25%` scale delta or decisive pan toward the focal detail) **AND/OR** a snappy **angle cut to a tight close-up** (e.g., rising steam, spark, trembling needle, reacting hand) within **`0.8–1.2s`**.
   - Never rely on gentle micro-breathing alone or park on a wide establishing shot past `1.5s`. Never open on a dim, muddy, or empty solid backdrop waiting for props to slide in.

3. **LAW 3 — 4-WORLD COLOR SYSTEM:**
   Never stay in one flat room. Alternate cleanly across 4 visual worlds every `4–8s`:
   - **World 1 (`reality`):** Bright Grounded Indian Reality (Frame 0 & looping symmetry outro)
   - **World 2 (`mustard`):** Golden-Mustard Studio Diorama (warm ochre/paper tabletop explainer stage with subtle notebook punch-holes/fold texture)
   - **World 3 (`micro`):** High-Contrast Micro / Cutaway World (internal organs, switch brass contacts, copper coils, airflow X-rays, museum spotlight)
   - **World 4 (`proof`):** Tactile Proof & Data Props (printed journal PDFs with animated highlighter bars, brass mechanical flip-counters, handwritten index cards, taped checklists, phone/WhatsApp mockups)

4. **LAW 4 — NOTHING MOVES ALONE (CAUSE & EFFECT):**
   Whenever a primary prop moves, at least one secondary physical response MUST trigger simultaneously (contact shadow shifts, light dims/glows, dust scatters, liquid ripples, needle trembles, or red warning vignette pulses).

5. **LAW 5 — 2.5s TO 4.5s VISUAL BEAT CADENCE:**
   State change, angle change, or cutaway every `2.5–4.5s`. Never hold a static angle for `7+` seconds, and never flash an X-ray or icon badge for `< 1.5s` without giving viewers time to read it.

6. **LAW 6 — 80s TO 125s FULL DOCUMENTARY RUNTIME:**
   Target `80–125` seconds for full explainers so Average View Duration reaches `55–85s+`. Avoid rushed `30–40s` trivia formats for diorama documentaries.

7. **LAW 7 — LOOPING VISUAL SYMMETRY:**
   Return to the Frame-0 location/hero object in the final `5–8` seconds to create visual closure and replay momentum.

8. **LAW 8 — AUDIO-FIRST SYNC PIPELINE:**
   Always tighten `voice.wav` -> `voice_tight.wav` (silence gaps clamped to `~0.12–0.16s`, keeping a `~0.24s` beat only on major twist pauses) BEFORE generating word-level timestamps (`words.srt`) and locking animation frames.

9. **LAW 9 — 3-ACT REAL BGM + DIEGETIC FOLEY:**
   Never generate procedural/synthesized BGM loops. Use real copyright-safe MP3s from `public/assets/bgm/` (or verified real MP3 tracks in `public/bgm/`) at `0.10–0.13` volume shifting across 3 acts:
   - **Act 1:** Subtle pulse / curiosity
   - **Act 2:** Dark tension / science
   - **Act 3:** Warm hopeful relief piano crossfade (`~0.8s` crossfade)
   Attach quiet diegetic foley SFX (`0.14–0.22`) to real object actions (clicks, clinks, liquid pours, paper slides, marker squeaks, counter flips).

10. **LAW 10 — ONE-SCENE-PER-TURN BUILD & APPROVAL GATE:**
    Never blindly code multiple scenes in one turn. Follow the **STRICT TURN-LOCKED APPROVAL PROTOCOL** (Section 0): build **ONE scene at a time**, render both `.render-cache/<video-name>/previews/<sceneId>_sheet.png` and `out/previews/<video-name>/<sceneId>.mp4` via `scripts/render_scene_preview.mjs`, audit against the 8 Loser Bans, mark `"in_review"`, and **HARD STOP** until the user approves.

---

## 3. The 8 Loser Bans (Instant Rejection — Never Violate)

- **BAN 1 — ZERO SVG/CSS PHYSICAL PROPS:**
  NEVER draw humans, faces, hands, food, eggs, organs, furniture, cylinders, switches, or vehicles using SVG shapes or CSS blobs. Every physical object MUST be a 2K photorealistic PNG cutout. Use SVG/Canvas STRICTLY for invisible/UI overlays (electric arcs, flow arrows, highlighter strokes, checkmarks, progress gauges, waveforms, headlines).
- **BAN 2 — NO RECYCLED GENERIC CLIPART ACROSS VIDEOS:**
  Every Short gets fresh scene-matched plates and hero props inside `public/<video-name>/`.
- **BAN 3 — NO POWERPOINT SLIDE-INS:**
  Ban robotic linear tweens sliding flat stickers onto blank colored backgrounds. Use realistic `spring()` physics, grounded contact shadows, custom pivot origins (`transformOrigin`), and 2.5D parallax depth.
- **BAN 4 — NO TRIPLE-TEXT CLUTTER OR KARAOKE SUBTITLES:**
  Strictly zero word-by-word bottom subtitles, zero channel watermarks/handles on screen, and zero redundant floating red pill boxes repeating the headline. Allow ONLY two clean visual-text modes (configured per Short in `timeline.json`):
  - `mayank_headlines`: Clean 2-tier condensed bold uppercase top-left English/Hinglish chapter stamps (small crisp white top line + large gradient orange/cyan/red/green punchline, max 2–4 words).
  - `tubegenix_clean`: Zero floating headlines; text only when physically printed on diegetic props (`30 mA`, `1906`, calendar dates) or glossy minimal vector icons (`⚠️`, `✓`, `❌`).
- **BAN 5 — NO OVERLAYS SLICING FACES:**
  Keep notebook fold creases subtle (`opacity <= 0.12`, default `<= 0.10`) and NEVER place harsh white vertical lines directly across eyes, faces, or headlines.
- **PERMANENT SHORTS UI SAFE-ZONE RULE (1080×1920):**
  - Bottom **`24%`** (**`y > 1460px`**) and right **`14%`** (**`x > 930px`**) are YouTube Shorts UI danger zones (title, channel info, like/comment/share icons).
  - **NEVER** place hero props below **`y = 1420px`**.
  - Keep primary props centered between **`y = 550px` and `y = 1350px`** and **`x = 90px` to `910px`**.
- **BAN 6 — NO WHOOSH SPAM:**
  Ban firing the same loud hissy whoosh on every cut. Any subtle transition air sound must be low-passed (`<= 1200 Hz`) and kept quiet (`<= 0.14`).
- **BAN 7 — NO CHATGPT/WEBMD SUMMARY SCRIPTS:**
  Ban vague fluff ("body is smart", "bahut badi galti"), Western unlocalized examples (no bacon/sausage for Indian audiences), dry 6-item medical disclaimer endings, and "follow karo" Instagram CTAs.
- **BAN 8 — NO FLAT MONOTONE AUDIO OR UNMUTED AI CLIPS:**
  Always set `volume={0}` on all AI `.mp4` clips and never stretch voice playback above `1.06x`.

---

## 4. Modular Diorama Skills (Read Before Executing Each Stage)

1. `.agents/skills/01-script-and-director/SKILL.md` — 6-beat 80–125s script audit, `timeline.json`, and 2K `image_prompts.md`
2. `.agents/skills/02-asset-prep/SKILL.md` — `scripts/prep_assets.py` chroma stripping, spill suppression, and `asset_manifest.json`
3. `.agents/skills/03-diorama-animator/SKILL.md` — One-shot-at-a-time build with `src/components/diorama/` + 3-frame preview QA
4. `.agents/skills/04-audio-mix-master/SKILL.md` — `scripts/tighten_voice.py`, SRT sync check, 3-act real BGM, diegetic foley, and final `1080×1920` `30fps` render

---

## 5. Legacy Compatibility & Hardware Defaults

- **Target render spec:** Full HD `1080×1920` (`9:16`), **`30fps` locked default** (`60fps` only when explicitly requested), H.264, `yuv420p`, `crf 18` (final diorama master) -> `out/<video-name>-final.mp4`.
- **Hardware & caching:** `npm run hw` (`scripts/lib/media-tools.js`) detects CPU/RAM/GPU (`h264_nvenc` / `h264_amf` / `h264_qsv` / `libx264`) and full system FFmpeg. Legacy `DarkPsychologyShort` episodes (`src/scenes/<slug>/`) continue using `scripts/smart-render.js` and `public/bgm/` + `public/sfx/` untouched; **do NOT modify legacy episodes unless explicitly requested**.
- **PowerShell note:** Always quote `'--'` when forwarding flags through npm (`npm run render '--' <slug> --status`) or invoke `node scripts/...` directly.
- **Final completion reply style:** Keep final replies concise with resolution/fps/duration, created/updated file summary, and clickable `file:///` links to outputs.
