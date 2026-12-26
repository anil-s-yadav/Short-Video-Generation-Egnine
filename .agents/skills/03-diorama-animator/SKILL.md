---
name: 03-diorama-animator
description: Builds isolated 2.5D Living Diorama scenes (Hook.tsx, Scene01.tsx ... Outro.tsx) strictly ONE scene per turn under the Turn-Locked Approval Protocol, registers only built scenes in src/scenes/<video-name>/registry.ts, renders a playable preview MP4 plus 3-frame QA contact sheet via scripts/render_scene_preview.mjs, updates scene_status.json, and HARD STOPs for user review.
---

# 03 — Diorama Animator (Strict One-Scene-Per-Turn Approval Gate)

Read `AGENTS.md`, `public/<video-name>/scene_status.json`, and `public/<video-name>/asset_manifest.json` FIRST before editing any scene file.

> **Prerequisite Gate:** NEVER start building `Hook.tsx` / `SceneXX.tsx` unless ALL 5 exist in `public/<video-name>/`:
> 1. `voice_tight.wav` (`48kHz`, tightened & mastered)
> 2. `words.srt` (exact Hindi Devanagari, DP-aligned to `voice_tight.wav`)
> 3. Prepped user images/clips + `asset_manifest.json` (`scripts/prep_assets.py`)
> 4. `timeline.json` (`timingLocked: true` against `words.srt`)
> 5. `scene_status.json`

---

## STRICT TURN-LOCKED APPROVAL PROTOCOL (MANDATORY)

Every Short is built and approved sequentially:
**`00_hook` -> `01_scene` -> `02_scene` -> ... -> `NN_scene` -> `99_outro` -> `FINAL RENDER`.**

### Hard-Stop Rules
- **NEVER GENERATE MULTIPLE SCENES IN ONE TURN.**
- Read `public/<video-name>/scene_status.json` before touching any file.
- You are **strictly forbidden** from creating, editing, or scaffolding `Scene02.tsx` (or any later scene) while `00_hook` or `01_scene` is still `"pending"` or `"in_review"`.
- Build or revise **AT MOST ONE SCENE PER TURN**.

### Exact 5-Step Per-Scene Execution Loop
1. **Build ONLY the active scene file** in `src/scenes/<video-name>/` (`Hook.tsx`, `Scene01.tsx`, `Scene02.tsx`, ..., `Outro.tsx`):
   - Export the React component cleanly and register ONLY built scenes inside `src/scenes/<video-name>/registry.ts` (typed as `DioramaVideoRegistry` from `../dioramaRegistry`).
   - Add the video's single entry in `src/scenes/dioramaRegistry.ts` when building `00_hook` (so unbuilt future scenes never break `npx tsc --noEmit`).
   - Use exact dimensions from `asset_manifest.json` and build strictly with `src/components/diorama/` primitives (see Section 2 below).
2. **Render Playable Preview MP4 + 3-Frame Contact Sheet:**
   ```powershell
   node scripts/render_scene_preview.mjs <video-name> <sceneId>
   ```
   Outputs BOTH:
   - `out/previews/<video-name>/<sceneId>.mp4` (playable `1080×1920`, `30fps` MP4 with exact sliced `voice_tight.wav`, matching BGM act, and scene-relative SFX cues)
   - `.render-cache/<video-name>/previews/<sceneId>_sheet.png` (3-frame `start+3 / mid / end-3` contact sheet)
   Inspect `<sceneId>_sheet.png` via `read_file` against the 8 Loser Bans before continuing; fix defects in this same scene if found.
3. **Update State Machine:**
   ```powershell
   node scripts/update_scene_status.mjs <video-name> review <sceneId>
   ```
   Sets ONLY `<sceneId>` to `"in_review"` and increments `revisions`.
4. **Output Short Review Card:**
   - **Scene ID & duration:** `<sceneId>` (`<startSec>s -> <endSec>s`)
   - **Spoken Hindi line:** exact line from `timeline.json`
   - **Preview MP4 link:** clickable `file:///` link to `out/previews/<video-name>/<sceneId>.mp4`
   - **Progress:** e.g., `Scene 2 of 14 — awaiting your review`
5. **HARD STOP.** End your turn immediately and wait for the user's reply (`approve` / `fix: ...` / `redo: ...`). Do NOT start the next scene automatically.

### User Command Handling
- **`approve` (or `ok`, `good`, `next`):**
  1. Run `node scripts/update_scene_status.mjs <video-name> approve <sceneId>`.
  2. Read the new `currentSceneId` (next `"pending"` scene).
  3. Build **ONLY** that single next scene, render its MP4 preview + contact sheet, mark it `"in_review"`, print the review card, and **HARD STOP**.
- **`fix: <feedback>` (or change notes):**
  1. Edit **ONLY** the current `"in_review"` scene file.
  2. Re-render `out/previews/<video-name>/<sceneId>.mp4` + contact sheet.
  3. Re-run `node scripts/update_scene_status.mjs <video-name> review <sceneId>` (keeps `"in_review"`, increments `revisions`), print the updated review card, and **HARD STOP**.
- **`redo: <new idea>`:**
  1. Rewrite **ONLY** the current `"in_review"` scene from scratch (updating its entry in `timeline.json` if needed).
  2. Re-render its preview MP4 + contact sheet, keep status `"in_review"`, print the updated review card, and **HARD STOP**.
- **Approving `99_outro`:**
  1. Run `node scripts/update_scene_status.mjs <video-name> approve 99_outro` (`finalRenderUnlocked: true`).
  2. Do **NOT** auto-render the full video. Print the full approved checklist (`00_hook` through `99_outro`) and ask the user to confirm **`render final`** (or request tweaks to any scene ID).

---

## 2. Diorama Primitives & Loser-Ban Self-QA Checklist

Build every scene using `src/components/diorama/`:
- `<DioramaStage world={...}>` — `reality | mustard | micro | proof` (`showPaperFold` opacity `<= 0.10`, strictly away from faces)
- `<PropLayer />` — grounded shadows (`contact | soft | deep`), hinge `pivot`, `springPop`/`rise`/`drop`, 2.5D parallax `depth`, and locked `altSrc` + `swapProgress`
- `<KineticHeadline />` — ONLY when `textMode === "mayank_headlines"` (top-left `top: 110px, left: 64px`, max 2–4 words)
- `<OpenLoopPill />`, `<PaperProofCard />`, `<MechanicalFlipCounter />`, `<TapedChecklist />`, `<ShareOutroStage />`
- `<ElectricArcOverlay />`, `<FlowArrowTrack />`, `<LiquidBeakerMeter />` — strictly invisible/UI/fluid vector overlays

**Every contact sheet (`<sceneId>_sheet.png`) MUST pass:**
- [ ] Zero SVG/CSS physical props (2K PNG cutouts only for real objects/humans/food/organs/hardware)
- [ ] Zero green-screen halo or jagged alpha edges
- [ ] Zero cropped heads, hands, or clipped headlines
- [ ] **SHORTS UI SAFE-ZONE RULE (`1080×1920`):** Bottom `24%` (`y > 1460px`) and right `14%` (`x > 930px`) are YouTube Shorts UI danger zones. **NEVER** place hero props below `y = 1420px`; keep primary props centered within **`y = 550–1350px`** and **`x = 90–910px`**.
- [ ] Zero overlays or fold lines slicing eyes/faces
- [ ] Realistic `spring()` physics + Cause-and-Effect secondary response (Law 4)
- [ ] Zero bottom karaoke subtitles, zero watermarks, zero redundant headline-repeating pills
- [ ] Any optional AI `.mp4` clip has `volume={0}`, `muted`, and `scale >= 1.08`
- [ ] Readable timing (badges/X-rays visible `>= 1.5s`, kinetic Frame 0 on `00_hook`)
- [ ] **First-Second Opening Motion (`00_hook` only):** Never hold a static establishing shot during `0.0s–2.0s`; include a crisp dynamic zoom/whip-pan (`>= 18–25%` delta) **and/or** a snappy close-up angle cut (e.g., steam, spark, focal prop) within the first `0.8–1.2s`
