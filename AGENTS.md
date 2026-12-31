# YouTube Shorts Video Generation Rules (Cross-PC Strategy)

These rules govern every Short generated in this repository (**Full HD `1080×1920` minimum — never ship sub-1080p drafts**, **`30fps` locked default** for 24fps AI clips; use `--fps=60` only when explicitly requested). Follow them strictly on every episode (`src/scenes/<slug>/`).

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

## 4. Folder & Asset Hygiene (`public/`, Code-Only Git)
- **One canonical `kebab-case` folder per episode (`public/<slug>/`):** Never create a second `public/<slug>/` folder if assets were dropped into a space or underscore folder (`npm run new:episode` and `npm run clean:public -- --fix` enforce this automatically).
- **Code-Only Git (NEVER commit episode `.mp4`/`.wav`/`.mp3`/`.png`):** `.gitignore` excludes `public/*/clips/`, `public/*/cutouts/`, `public/*/*.{mp4,wav,mp3,png,jpg}`, `raw-assets/`, `.render-cache/`, and `out/`. Commit ONLY `src/`, `scripts/`, `src/data/*.json`, `public/bgm/`, `public/sfx/`, and small text configs so cross-PC `git clone`/`git pull` stays `< 30 MB`.
- **Reclaim local SSD cache after publishing:** Run `npm run clean:episode <slug>` (clears `.render-cache/<slug>-*` and `out/parts/<slug>/`) once a Short's final `out/*.mp4` is exported.

## 5. Multi-Part Chunked Caching & Fast Edit-Render Protocol (CRITICAL)
Every render goes through `scripts/smart-render.js` + `scripts/lib/chunk-cache-engine.js` + `scripts/lib/fast-render-optimizer.js` (`.render-cache/<slug>-<mode>/`, `.remotion-tmp/bundle-cache/app/`, `out/parts/<slug>/`, and final `out/<outFile>`). Never run raw `npx remotion render` or `npx remotion still` (which re-copy 730MB+ `public/`):
- **True Multi-Part Cache Isolation & Batch Pipeline:** Each scene in `src/scenes/<slug>/episode.config.json` (or sub-chunked via `--max-part-sec=<sec>`) is hashed independently on its own `Scene*.tsx`, its own frame range `[start, end]`, its referenced `public/` assets, and its overlapping `[startFrame, endFrame]` slice in `src/data/*.json` (excluding `*Thumb.tsx` and unrelated scenes). Adjacent dirty parts batch-render in ONE Chromium pass with exact IDR keyframes (`-bf 0 -sc_threshold 0 -force_key_frames`), piggyback full `audio.aac` via `separateAudioTo`, verify split frame counts via `ffprobe`, reuse the persistent Webpack bundle when `src/` is unchanged, and tune ANGLE GL + CPU-matched `concurrency` automatically.
- **Always inspect, QA, or re-render ONLY changed parts:**
  - Check what is cached vs dirty without rendering: `npm run render -- <slug> --status`
  - Fast QA stills without copying full `public/`: `npm run render -- <slug> --qa=0,615,662,978 --qa-only`
  - Standard smart incremental render (skips Webpack/Chromium if cached, re-renders only dirty parts, outputs playable per-part clips in `out/parts/<slug>/` + stitched master `out/<outFile>`): `npm run render -- <slug>`
  - Target/force specific edited part(s) only: `npm run render -- <slug> --part=5` or `--part=2,6` or `--from-part=4`
  - Split long scenes into smaller sub-chunks: `npm run render -- <slug> --max-part-sec=3`
  - Re-mix audio only (skips all video part renders): `npm run render -- <slug> --audio`
  - Fast draft + thumbnail + QA stills: `npm run render -- <slug> --draft --thumb --qa=0`
  - Advanced flags: `--no-parts` (skip `out/parts/`), `--clean-cache`, `--no-batch`, `--no-bundle-cache`, `--concurrency=N`, `--gl=angle|egl|swangle`.
- **When editing timelines (`src/data/*.json` or `episode.config.json`):** Keep `episode.config.json` updated cleanly with exact scene `[start, end]` frame ranges, and put per-scene captions/cues inside `src/data/<slug>_timeline.json` so editing text/cues in one part leaves all other cached parts intact.

## 6. High-CTR YouTube Home-Screen Safe Thumbnail Standard (`src/engine/ViralThumbnail.tsx`)
Every episode thumbnail (`*Thumb.tsx` + `ShortThumbnail.tsx`) MUST use `<ViralThumbnail />` (`feedSafe` and `singleHeadlineOnly` enabled by default) designed cleanly for BOTH the 9:16 player AND YouTube's cropped Home-screen Shorts shelf:
- **Zero extra text lines / badges / bottom clutter:** Render ONLY the **1 Hindi headline** (`singleHeadlineOnly=true` strips `stampText`, `spotlight.label`, top `liveBadge`, and `bottomHook` automatically so nothing collides with YouTube's top chrome or bottom white 2-line video title at `y >= 1380px`).
- **Shelf-Safe Single Hindi Headline (`topOffsetPx ~ 248px`, `left/right = 64px`):** Use **1 crisp `2–4` word Hindi `headline`** (`headlineAccent` in `#FACC15`/`#FF2D20`, `16px` stroke) — minimal text, zero extra pills or English sub-banners, and never covering human eyes.
- **Mid-Frame Focal Direction (`y = 520px..1300px`):** Place the dashed `spotlight` reticle (no text `label`) and curved neon `arrow` strictly inside `y = 520..1280px` pointing at the key visual prop, over a subtle dark lower gradient so YouTube's white feed title reads cleanly.

## 7. Response Style After Completion
- Keep final completion responses concise: show only essential info (resolution/fps/duration/commit) + clickable links to the final video and thumbnail.
