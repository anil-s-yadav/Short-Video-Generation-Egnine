# YouTube Shorts Video Generation Rules (Cross-PC Strategy)

These rules govern every Short generated in this repository (**Full HD `1080×1920` minimum — never ship sub-1080p drafts**, **`60fps` locked**). Follow them strictly on every episode (`src/scenes/<slug>/`).

## 1. Visual Minimalism, Mobile Safe Zone & Anti-Clutter (CRITICAL)
- **ONE focus per beat:** Show **1 clear hero prop, diagram, or video clip** at a time. Never stack 3+ cards, comparison panels, or multi-bullet `PinnedCard` lists simultaneously.
- **No top-caption eye-bounce:** Default to a clean **UltraMinds-style HUD focus** (omit full-sentence top caption bars unless explicitly requested). Keep HUD callouts (`WordPunch`, `HudBadge`, `CounterPunch`) to **1–3 punchy words/numbers max**.
- **Strict Mobile Shorts Safe Zone:** Keep ALL critical text, badges, counters, and labels between **`18%` from top (`y >= 346px`) and `28%` from bottom (`y <= 1382px`)**, with at least **`12%` right-edge clearance (`right >= 136px`)** so YouTube's top/bottom/right UI never overlaps them.
- **Zero visual repetition & grounded cutouts:** Never spoil future character cutouts in the hook; advance cleanly every `2–3s` (`clips/*.mp4`, physics SVG, grounded action). For road/floor cutouts, skip pasted neon glow outlines and ground them with `<ContactShadow />`, matching ground lines, pan parallax, and foreground atmosphere.

## 2. Editing-First Visual Craft & Seamless Loop (`src/engine/EditFX.tsx`)
Drive pacing with camera motion and crisp HUD primitives instead of boxed UI layouts:
- **`PunchZoom`:** Slow pull-outs (`1.18 → 1.05`), push-ins (`1.0 → 1.15`), and focal zoom ramps (`transformOrigin`).
- **`WhipCut` & `GlitchSplit`:** Brisk `8–10f` directional cuts and `3–5f` chromatic micro-glitches on sudden impacts.
- **`ImpactFlash` & `CameraRig`:** Brief optical flashes + crisp `2–5f` camera shakes synced to spoken punches and SFX.
- **`HudBadge`, `WordPunch`, `CounterPunch`, `ArcPointer`, `FocalSpotlight`:** Clean strokes/pills/counters inside the safe zone over radial depth vignettes.
- **Seamless Loop Ending:** Trim outro CTA drag; leave a `~0.20s` micro-beat before the final unsped (`0.92x–1.0x`) loop connector word + `~0.08s–0.12s` safety pad + `0.3s` opening-frame visual snap back to `0:00.0`.

## 3. Audio & Timing Discipline
- **Voiceover is hero (`1.0` = `100%` volume):** Align every scene cut and beat to FFmpeg `silencedetect` timestamps (`atrim` before `atempo` when pacing speed).
- **Mandatory `<= 0.10s` Pause Trim:** Trim any silent pause longer than **`0.10s`** (right before phrases like *"पर रुकिए"*, *"ताकि"*, scene switches) down to `~0.08s` using `npm run tighten:vo <slug>` or `<AudioEngine voiceSegments={VOICE_SEGMENTS} />` ([trimPauses.ts](src/engine/audio/trimPauses.ts)).
- **Centralized BGM (`public/bgm/` + `bgmKey`):** Store ALL BGM tracks in `public/bgm/` registered in `src/engine/audio/bgmMap.ts` (`0.08–0.11` volume with silence `dropouts` before reveals). Keep SFX in `public/sfx/` (`<= 0.25`).
- **Never use `default.mp3` anywhere.**

## 4. Folder & Asset Hygiene (`public/`)
- **One canonical `kebab-case` folder per episode (`public/<slug>/`):** Never create a second `public/<slug>/` folder if assets were dropped into a space or underscore folder (`npm run new:episode` and `npm run clean:public -- --fix` enforce this automatically).
- **Keep processed derivatives inside `public/<slug>/clips/` and `public/<slug>/cutouts/`** and move unreferenced raw source originals to git-ignored `raw-assets/<slug>/` once finished, keeping GitHub lean and `smart-render.js` staging fast.

## 5. Multi-Part Chunked Caching & Fast Edit-Render Protocol (CRITICAL)
Every render goes through `scripts/smart-render.js` + `scripts/lib/chunk-cache-engine.js` (`.render-cache/<slug>-<mode>/`, `out/parts/<slug>/`, and final `out/<outFile>`). Never run raw `npx remotion render` for iterative edits:
- **True Multi-Part Cache Isolation:** Each scene in `src/scenes/<slug>/episode.config.json` (or sub-chunked via `--max-part-sec=<sec>`) is hashed independently on its own `Scene*.tsx`, its own frame range `[start, end]`, its referenced `public/` assets (`clips/`, `cutouts/`), and its overlapping `[startFrame, endFrame]` slice in `src/data/*.json` (while excluding `*Thumb.tsx` and unrelated scenes).
- **Always inspect or re-render ONLY changed parts:**
  - Check what is cached vs dirty without rendering: `npm run render -- <slug> --status`
  - Standard smart incremental render (skips Chromium if 100% cached, re-renders only dirty parts, outputs playable per-part clips in `out/parts/<slug>/` + stitched master `out/<outFile>`): `npm run render -- <slug>`
  - Target/force specific edited part(s) only: `npm run render -- <slug> --part=5` or `--part=2,6` or `--from-part=4`
  - Split long scenes into smaller sub-chunks: `npm run render -- <slug> --max-part-sec=3`
  - Re-mix audio only (skips all video part renders): `npm run render -- <slug> --audio`
  - Fast draft + thumbnail: `npm run render -- <slug> --draft --thumb`
  - Skip exporting individual `out/parts/<slug>/` clips if unwanted: `--no-parts`; reset episode cache: `--clean-cache`.
- **When editing timelines (`src/data/*.json` or `episode.config.json`):** Keep `episode.config.json` updated cleanly with exact scene `[start, end]` frame ranges, and put per-scene captions/cues inside `src/data/<slug>_timeline.json` so editing text/cues in one part leaves all other cached parts intact.
