/**
 * Single Source of Truth — ParkedCarACShort (TUBEGENIX Documentary + Meanwhile Mayank Editing Style)
 * All scene start/end seconds, trim (`startFrom` frames @ 30fps), `playbackRate`, camera motion,
 * icon cue seconds, and SFX cue seconds live here so any beat can be tweaked by ±0.2s effortlessly.
 */

export const SLEEP_IN_CAR_FPS = 30;
export const VOICE_DURATION_SEC = 52.24; // exact ffprobe duration of public/sleep-in-car/voice.wav
export const SLEEP_IN_CAR_TOTAL_FRAMES = Math.ceil((VOICE_DURATION_SEC + 0.6) * SLEEP_IN_CAR_FPS); // 1586f (52.867s)
export const SLEEP_IN_CAR_VOICE_SRC = "sleep-in-car/voice.wav";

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
  /** Minimum >= 1.0 (clips are pre-cropped watermark-free, plus extra Meanwhile Mayank push) */
  scaleFrom: number;
  scaleTo: number;
  scaleEasing: "out" | "inOut" | "linear";
  originX: string;
  originY: string;
  driftX?: number; // px from -driftX/2 to +driftX/2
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
    endSec: 4.0,
    startFrom: 0,
    playbackRate: 1.2,
    scaleFrom: 1.06,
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
    startSec: 4.0,
    endSec: 11.95,
    startFrom: 0,
    playbackRate: 1.0,
    scaleFrom: 1.02,
    scaleTo: 1.11,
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
    startSec: 11.95,
    endSec: 14.15, // trimmed ~1.5s off tail right after amber LED glows
    startFrom: 0,
    playbackRate: 1.18,
    scaleFrom: 1.04,
    scaleTo: 1.16,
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
    startSec: 14.15, // +1.50s extra read time (3.30s total) for the cyan looping arrows!
    endSec: 17.45,
    startFrom: 0,
    playbackRate: 1.08,
    scaleFrom: 1.04,
    scaleTo: 1.12,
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
    startSec: 17.45,
    endSec: 22.5,
    startFrom: 0,
    playbackRate: 1.22,
    scaleFrom: 1.04,
    scaleTo: 1.14,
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
    startSec: 22.5,
    endSec: 28.75,
    startFrom: 15, // skips static 0.5s opening
    playbackRate: 1.14,
    scaleFrom: 1.04,
    scaleTo: 1.13,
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
    startSec: 28.75,
    endSec: 33.15,
    startFrom: 60, // 2.00s source offset -> collision at ~4.35s lands exactly on "200 गुना" (30.56s)!
    playbackRate: 1.3,
    scaleFrom: 1.04,
    scaleTo: 1.12,
    scaleEasing: "out",
    originX: "50%",
    originY: "58%",
    gradeFilter: AMBER_GRADE,
    transitionIn: "zoom-cut",
  },
  {
    id: 8,
    name: "Scene08SilentSleepMacro",
    clipSrc: "sleep-in-car/clips/08_silent_sleep_still.png", // tight dark-basement sleeping-man portrait (100% continuity!)
    startSec: 33.15,
    endSec: 39.65,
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
    startSec: 39.65,
    endSec: 44.75,
    startFrom: 0,
    playbackRate: 1.38,
    scaleFrom: 1.02,
    scaleTo: 1.1,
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
    startSec: 44.75,
    endSec: 46.6,
    startFrom: 0,
    playbackRate: 1.55, // pre-reversed clip so glass visibly rolls DOWN inside 1.85s!
    scaleFrom: 1.02,
    scaleTo: 1.09,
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
    startSec: 46.6,
    endSec: SLEEP_IN_CAR_TOTAL_FRAMES / SLEEP_IN_CAR_FPS,
    startFrom: 0,
    playbackRate: 1.2,
    scaleFrom: 1.1,
    scaleTo: 1.02,
    scaleEasing: "out",
    originX: "50%",
    originY: "48%",
    gradeFilter: DAYLIGHT_GRADE,
    transitionIn: "zoom-cut",
  },
];

/** Exact Whisper-locked global icon/impact cue timestamps (in seconds). */
export const CUE_TIMES_SEC = {
  s01Warning: 2.7,          // "रुकिए"
  s02Check: 7.95,           // "अंदर तो एसी चल रहा है"
  s02Cross: 10.18,          // "यहीं ज़्यादातर लोग फँसते हैं"
  s03LedClick: 12.82,       // amber recirculation LED clicks ON ("रीसर्कुलेशन मोड")
  s06NoScent: 26.9,         // "न बदबू होती है"
  s06NoColor: 27.98,        // "न रंग"
  s07Impact200x: 30.56,     // "200 गुना" (matches sphere collision!)
  s08DarkenStart: 37.35,    // "और आँख फिर नहीं खुलती"
  s08Heartbeat: 38.05,      // low muffled heartbeat / sub drop
  s09KeyOffCheck: 43.8,     // "इंजन बंद रखिए"
  s10WindowCheck: 45.2,     // "शीशे थोड़े खुले छोड़िए"
  s11SharePulse: 47.4,      // phone share icon tap early in shot
  outroFadeStart: SLEEP_IN_CAR_TOTAL_FRAMES / SLEEP_IN_CAR_FPS - 0.5, // smooth 0.5s fade to black
} as const;

export interface SfxCue {
  src: string;
  atSec: number;
  durationSec?: number;
  volume: number;
}

export interface BgmBedCue {
  src: string;
  atSec: number;
  durationSec: number;
  volume: number;
  fadeInSec: number;
  fadeOutSec: number;
}

/**
 * Smooth crossfading background music beds:
 * - 0:00 → 40.6s: dark documentary tension BGM (audible on mobile speakers, ~10% volume)
 * - 39.2 → end:   crossfades smoothly into warm relief synth pad at 0:40
 */
export const BGM_BEDS: BgmBedCue[] = [
  {
    src: "sleep-in-car/sfx/suspense-mystery.mp3",
    atSec: 0.0,
    durationSec: 40.8,
    volume: 0.14,
    fadeInSec: 0.6,
    fadeOutSec: 2.0,
  },
  {
    src: "sleep-in-car/sfx/relief_warm_pad.wav",
    atSec: 39.2,
    durationSec: 13.67,
    volume: 0.12,
    fadeInSec: 1.5,
    fadeOutSec: 0.8,
  },
];

export const SFX_CUES: SfxCue[] = [
  // Major world transitions (softened warm low-pass whoosh, ~35% quieter)
  { src: "sleep-in-car/sfx/whoosh_cut.wav", atSec: 22.42, volume: 0.14 }, // into Clip 06 mustard studio
  { src: "sleep-in-car/sfx/whoosh_cut.wav", atSec: 39.55, volume: 0.15 }, // into Clip 09 daylight relief
  { src: "sleep-in-car/sfx/whoosh_cut.wav", atSec: 44.68, volume: 0.12 }, // into Clip 10 fresh air breeze
  { src: "sleep-in-car/sfx/whoosh_cut.wav", atSec: 46.52, volume: 0.12 }, // into Clip 11 dusk rooftops

  // Impact bass thuds
  { src: "sleep-in-car/sfx/thud_warning.wav", atSec: CUE_TIMES_SEC.s01Warning, volume: 0.35 },
  { src: "sleep-in-car/sfx/thud_warning.wav", atSec: CUE_TIMES_SEC.s02Cross, volume: 0.34 },
  { src: "sleep-in-car/sfx/thud_warning.wav", atSec: CUE_TIMES_SEC.s07Impact200x, volume: 0.38 },

  // Tactile clean UI pops
  { src: "sleep-in-car/sfx/pop_clean.wav", atSec: CUE_TIMES_SEC.s02Check, volume: 0.24 },
  { src: "sleep-in-car/sfx/pop_clean.wav", atSec: CUE_TIMES_SEC.s03LedClick, volume: 0.26 },
  { src: "sleep-in-car/sfx/pop_clean.wav", atSec: CUE_TIMES_SEC.s06NoScent, volume: 0.25 },
  { src: "sleep-in-car/sfx/pop_clean.wav", atSec: CUE_TIMES_SEC.s06NoColor, volume: 0.25 },
  { src: "sleep-in-car/sfx/pop_clean.wav", atSec: CUE_TIMES_SEC.s09KeyOffCheck, volume: 0.22 },
  { src: "sleep-in-car/sfx/pop_clean.wav", atSec: CUE_TIMES_SEC.s10WindowCheck, volume: 0.22 },

  // Scene 08 somber muffled heartbeat / sub drop
  { src: "sleep-in-car/sfx/heartbeat_drop.wav", atSec: CUE_TIMES_SEC.s08Heartbeat, volume: 0.3 },

  // Warm confirmation chimes
  { src: "sleep-in-car/sfx/chime_safe.wav", atSec: CUE_TIMES_SEC.s09KeyOffCheck, volume: 0.22 },
  { src: "sleep-in-car/sfx/chime_safe.wav", atSec: CUE_TIMES_SEC.s11SharePulse, volume: 0.22 },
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
