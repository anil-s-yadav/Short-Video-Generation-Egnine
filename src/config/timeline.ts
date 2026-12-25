/**
 * Single Source of Truth — ParkedCarACShort (TUBEGENIX Documentary + Meanwhile Mayank Editing Style)
 * Synced to `public/sleep-in-car/voice_tight.wav` (46.10s, pauses >0.25s trimmed to ~0.14s,
 * 0.24s dramatic beat after "रुकिए", gentle atempo=1.03).
 *
 * Shared assets:
 *   - Clips & voice: `public/sleep-in-car/`
 *   - Real MP3 BGM:  `public/assets/bgm/`
 *   - Shared SFX:    `public/assets/sfx/`
 */

export const SLEEP_IN_CAR_FPS = 30;
export const VOICE_DURATION_SEC = 46.1005; // exact ffprobe duration of public/sleep-in-car/voice_tight.wav
export const SLEEP_IN_CAR_TOTAL_FRAMES = Math.ceil((VOICE_DURATION_SEC + 0.5) * SLEEP_IN_CAR_FPS); // 1399f (46.633s)
export const SLEEP_IN_CAR_VOICE_SRC = "sleep-in-car/voice_tight.wav";

/** Skip quiet intro on the dark tension track so subtle suspense is audible right on Frame 0. */
export const TENSION_START_OFFSET_SEC = 8.0;

export const secToFrame = (sec: number): number => Math.round(sec * SLEEP_IN_CAR_FPS);

export type TransitionInKind = "none" | "zoom-cut" | "warm-flash" | "soft-cut";

export interface SceneTimingConfig {
  id: number;
  name: string;
  clipSrc: string;
  startSec: number;
  endSec: number;
  /** Video trim start in source frames (@ 30fps of prepared clip) */
  startFrom: number;
  /** Subtle speed ramp (1.0 = normal) */
  playbackRate: number;
  /** Dynamic camera scale (all clips pre-cropped watermark-free + scale >= 1.02–1.18) */
  scaleFrom: number;
  scaleTo: number;
  scaleEasing: "out" | "inOut" | "linear";
  originX: string;
  originY: string;
  driftX?: number;
  driftY?: number;
  gradeFilter: string;
  transitionIn: TransitionInKind;
}

const COOL_GRADE = "contrast(1.06) saturate(1.05)";
const AMBER_GRADE = "contrast(1.05) saturate(1.08)";
const DAYLIGHT_GRADE = "brightness(1.04) saturate(1.06)";

export const SLEEP_IN_CAR_SCENES: SceneTimingConfig[] = [
  {
    id: 1,
    name: "Scene01HookCarNap",
    clipSrc: "sleep-in-car/clips/01_hook_car_nap.mp4",
    startSec: 0.0,
    endSec: 3.0,
    startFrom: 0,
    playbackRate: 1.35,
    scaleFrom: 1.08,
    scaleTo: 1.18,
    scaleEasing: "out",
    originX: "50%",
    originY: "44%",
    gradeFilter: COOL_GRADE,
    transitionIn: "none",
  },
  {
    id: 2,
    name: "Scene02CoolAirVent",
    clipSrc: "sleep-in-car/clips/02_cool_air_vent.mp4",
    startSec: 3.0,
    endSec: 9.32,
    startFrom: 0,
    playbackRate: 1.22,
    scaleFrom: 1.08,
    scaleTo: 1.15,
    scaleEasing: "inOut",
    originX: "56%",
    originY: "46%",
    gradeFilter: COOL_GRADE,
    transitionIn: "zoom-cut",
  },
  {
    id: 3,
    name: "Scene03RecirculationButton",
    clipSrc: "sleep-in-car/clips/03_recirculation_button.mp4",
    startSec: 9.32,
    endSec: 11.2,
    startFrom: 0,
    playbackRate: 1.28,
    scaleFrom: 1.08,
    scaleTo: 1.18,
    scaleEasing: "out",
    originX: "50%",
    originY: "48%",
    gradeFilter: COOL_GRADE,
    transitionIn: "zoom-cut",
  },
  {
    id: 4,
    name: "Scene04CabinAirXray",
    clipSrc: "sleep-in-car/clips/04_cabin_air_xray.mp4",
    startSec: 11.2,
    endSec: 14.3, // 3.10s generous read time for cyan looping arrows + red barrier slash
    startFrom: 0,
    playbackRate: 1.15,
    scaleFrom: 1.08,
    scaleTo: 1.14,
    scaleEasing: "linear",
    originX: "50%",
    originY: "52%",
    driftX: 16,
    gradeFilter: COOL_GRADE,
    transitionIn: "zoom-cut",
  },
  {
    id: 5,
    name: "Scene05ExhaustSeepXray",
    clipSrc: "sleep-in-car/clips/05_exhaust_seep_xray.mp4",
    startSec: 14.3,
    endSec: 19.05,
    startFrom: 0,
    playbackRate: 1.3,
    scaleFrom: 1.08,
    scaleTo: 1.16,
    scaleEasing: "inOut",
    originX: "50%",
    originY: "58%",
    driftY: -18,
    gradeFilter: COOL_GRADE,
    transitionIn: "zoom-cut",
  },
  {
    id: 6,
    name: "Scene06InvisibleGasJar",
    clipSrc: "sleep-in-car/clips/06_invisible_gas_jar.mp4",
    startSec: 19.05,
    endSec: 24.55, // holds ~0.94s after "न रंग" pill pops so both ❌ pills read cleanly!
    startFrom: 18,
    playbackRate: 1.24,
    scaleFrom: 1.08,
    scaleTo: 1.15,
    scaleEasing: "inOut",
    originX: "52%",
    originY: "50%",
    gradeFilter: AMBER_GRADE,
    transitionIn: "zoom-cut",
  },
  {
    id: 7,
    name: "Scene07BloodGrip200x",
    clipSrc: "sleep-in-car/clips/07_200x_blood_grip.mp4",
    startSec: 24.55,
    endSec: 28.35,
    startFrom: 70, // 2.33s offset -> sphere collision @ 4.35s lands on "200 गुना" (26.11s)!
    playbackRate: 1.3,
    scaleFrom: 1.08,
    scaleTo: 1.14,
    scaleEasing: "out",
    originX: "50%",
    originY: "58%",
    gradeFilter: AMBER_GRADE,
    transitionIn: "zoom-cut",
  },
  {
    id: 8,
    name: "Scene08SilentSleepMacro",
    clipSrc: "sleep-in-car/clips/08_silent_sleep_still.png", // dark-basement sleeping-man continuity still
    startSec: 28.35,
    endSec: 34.47,
    startFrom: 0,
    playbackRate: 1.0,
    scaleFrom: 1.17,
    scaleTo: 1.08,
    scaleEasing: "inOut",
    originX: "50%",
    originY: "42%",
    gradeFilter: COOL_GRADE,
    transitionIn: "zoom-cut",
  },
  {
    id: 9,
    name: "Scene09KeyOffSafe",
    clipSrc: "sleep-in-car/clips/09_key_off_safe.mp4",
    startSec: 34.47,
    endSec: 39.1,
    startFrom: 0,
    playbackRate: 1.5,
    scaleFrom: 1.08,
    scaleTo: 1.14,
    scaleEasing: "out",
    originX: "50%",
    originY: "48%",
    gradeFilter: DAYLIGHT_GRADE,
    transitionIn: "warm-flash",
  },
  {
    id: 10,
    name: "Scene10WindowCrackSafe",
    clipSrc: "sleep-in-car/clips/10_window_crack_safe.mp4",
    startSec: 39.1,
    endSec: 40.7,
    startFrom: 0,
    playbackRate: 1.7,
    scaleFrom: 1.08,
    scaleTo: 1.13,
    scaleEasing: "out",
    originX: "50%",
    originY: "42%",
    gradeFilter: DAYLIGHT_GRADE,
    transitionIn: "zoom-cut",
  },
  {
    id: 11,
    name: "Scene11FamilySharePlane",
    clipSrc: "sleep-in-car/clips/11_family_share_plane.mp4",
    startSec: 40.7,
    endSec: SLEEP_IN_CAR_TOTAL_FRAMES / SLEEP_IN_CAR_FPS,
    startFrom: 0,
    playbackRate: 1.28,
    scaleFrom: 1.14,
    scaleTo: 1.08,
    scaleEasing: "out",
    originX: "50%",
    originY: "48%",
    gradeFilter: DAYLIGHT_GRADE,
    transitionIn: "zoom-cut",
  },
];

/** Exact voice_tight.wav-locked global icon/impact cue timestamps (seconds). */
export const CUE_TIMES_SEC = {
  s01Warning: 2.47,       // "रुकिए" (followed by 0.24s dramatic beat)
  s02Check: 6.29,         // "अंदर तो एसी चल रहा है"
  s02Cross: 7.92,         // "यहीं ज़्यादातर लोग फँसते हैं"
  s03LedClick: 10.16,     // amber recirculation LED clicks ON ("रीसर्कुलेशन मोड")
  s06NoScent: 22.51,      // "न बदबू होती है"
  s06NoColor: 23.61,      // "न रंग" (holds cleanly until 24.55s!)
  s07Impact200x: 26.11,   // "200 गुना" (aligned to sphere collision!)
  s08DarkenStart: 32.5,   // "और आँख फिर नहीं खुलती"
  s08Heartbeat: 33.15,    // low muffled heartbeat / sub drop
  s09KeyOffCheck: 38.31,  // "इंजन बंद रखिए"
  s10WindowCheck: 39.5,   // "शीशे थोड़े खुले छोड़िए"
  s11SharePulse: 41.45,   // phone share icon tap early in shot
  outroFadeStart: SLEEP_IN_CAR_TOTAL_FRAMES / SLEEP_IN_CAR_FPS - 0.5, // smooth 0.5s warm fade to black
} as const;

export interface BgmBedCue {
  src: string;
  atSec: number;
  durationSec: number;
  startOffsetSec?: number;
  volume: number;
  fadeInSec: number;
  fadeOutSec: number;
}

/**
 * Real MP3 BGM tracks from `public/assets/bgm/`:
 * - Tension: `Anno Domini Beats - Sinister.mp3` (0:00 → Scene 08 end + 0.8s overlap fade-out)
 * - Relief:  `Silent Partner - Calm.mp3` (crossfades in over 0.8s at Scene 09 → end, 0.8s fade-out)
 */
export const BGM_BEDS: BgmBedCue[] = [
  {
    src: "assets/bgm/Anno Domini Beats - Sinister.mp3",
    atSec: 0.0,
    durationSec: 35.27, // 34.47s (S08 end) + 0.8s overlap fade-out into S09
    startOffsetSec: TENSION_START_OFFSET_SEC,
    volume: 0.11,
    fadeInSec: 0.35,
    fadeOutSec: 0.8,
  },
  {
    src: "assets/bgm/Silent Partner - Calm.mp3",
    atSec: 34.47,
    durationSec: SLEEP_IN_CAR_TOTAL_FRAMES / SLEEP_IN_CAR_FPS - 34.47,
    startOffsetSec: 0.25, // skip tiny 0.21s leading silence
    volume: 0.12,
    fadeInSec: 0.8,
    fadeOutSec: 0.8,
  },
];

export interface SfxCue {
  src: string;
  atSec: number;
  durationSec?: number;
  volume: number;
}

export const SFX_CUES: SfxCue[] = [
  // Smooth low-passed transition whooshes (`lowpass=f=1200`, ~35% softer at 0.14)
  { src: "assets/sfx/whoosh_cut.wav", atSec: 18.98, volume: 0.14 }, // into Clip 06 mustard studio
  { src: "assets/sfx/whoosh_cut.wav", atSec: 34.4, volume: 0.14 },  // into Clip 09 daylight relief
  { src: "assets/sfx/whoosh_cut.wav", atSec: 39.03, volume: 0.13 }, // into Clip 10 fresh air breeze
  { src: "assets/sfx/whoosh_cut.wav", atSec: 40.63, volume: 0.13 }, // into Clip 11 dusk rooftops

  // Impact bass thuds
  { src: "assets/sfx/thud_warning.wav", atSec: CUE_TIMES_SEC.s01Warning, volume: 0.35 },
  { src: "assets/sfx/thud_warning.wav", atSec: CUE_TIMES_SEC.s02Cross, volume: 0.34 },
  { src: "assets/sfx/thud_warning.wav", atSec: CUE_TIMES_SEC.s07Impact200x, volume: 0.38 },

  // Tactile clean UI pops
  { src: "assets/sfx/pop_clean.wav", atSec: CUE_TIMES_SEC.s02Check, volume: 0.24 },
  { src: "assets/sfx/pop_clean.wav", atSec: CUE_TIMES_SEC.s03LedClick, volume: 0.26 },
  { src: "assets/sfx/pop_clean.wav", atSec: CUE_TIMES_SEC.s06NoScent, volume: 0.25 },
  { src: "assets/sfx/pop_clean.wav", atSec: CUE_TIMES_SEC.s06NoColor, volume: 0.25 },
  { src: "assets/sfx/pop_clean.wav", atSec: CUE_TIMES_SEC.s09KeyOffCheck, volume: 0.22 },
  { src: "assets/sfx/pop_clean.wav", atSec: CUE_TIMES_SEC.s10WindowCheck, volume: 0.22 },

  // Scene 08 somber muffled heartbeat / sub drop
  { src: "assets/sfx/heartbeat_drop.wav", atSec: CUE_TIMES_SEC.s08Heartbeat, volume: 0.3 },

  // Warm confirmation chimes
  { src: "assets/sfx/chime_safe.wav", atSec: CUE_TIMES_SEC.s09KeyOffCheck, volume: 0.22 },
  { src: "assets/sfx/chime_safe.wav", atSec: CUE_TIMES_SEC.s11SharePulse, volume: 0.22 },
];

export const getSceneFrameRange = (scene: SceneTimingConfig) => {
  const startFrame = secToFrame(scene.startSec);
  const endFrame =
    scene.id === SLEEP_IN_CAR_SCENES.length
      ? SLEEP_IN_CAR_TOTAL_FRAMES - 1
      : secToFrame(scene.endSec) - 1;
  return {
    startFrame,
    endFrame,
    durationFrames: Math.max(1, endFrame - startFrame + 1),
  };
};
