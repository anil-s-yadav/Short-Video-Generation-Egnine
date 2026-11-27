/**
 * Exact frame-synced Hindi voiceover alignment for WinterMorningWalkShort.
 *
 * Measured via FFprobe + FFmpeg silencedetect on public/winter-morning-walk/voiceover.mp3:
 * - Raw VO duration: 66.847313s (already pre-sped by user -> playbackRate = 1.0!)
 * - Clean tail pad: 0.50s (30 frames @ 60fps)
 * - Total composition frames: 4041 frames (67.35s @ 60fps)
 */
export const WINTER_FPS = 60;
export const WINTER_PLAYBACK_RATE = 1.0;
export const WINTER_RAW_VO_SEC = 66.847313;
export const WINTER_TAIL_FRAMES = 30;
export const WINTER_TOTAL_FRAMES =
  Math.ceil((WINTER_RAW_VO_SEC / WINTER_PLAYBACK_RATE) * WINTER_FPS) +
  WINTER_TAIL_FRAMES; // 4041 frames @ 60fps

export const voSecToFrame = (sec: number): number =>
  Math.round((sec / WINTER_PLAYBACK_RATE) * WINTER_FPS);

export interface WinterSceneWindow {
  id: number;
  name: string;
  start: number;
  end: number;
  duration: number;
  rawStartSec: number;
  rawEndSec: number;
}

export const WINTER_SCENES: WinterSceneWindow[] = [
  { id: 1, name: "Scene1_Hook", start: 0, end: 555, duration: 556, rawStartSec: 0.0, rawEndSec: 9.26 },
  { id: 2, name: "Scene2_ToxicSmog", start: 556, end: 955, duration: 400, rawStartSec: 9.26, rawEndSec: 15.93 },
  { id: 3, name: "Scene3_InversionTrap", start: 956, end: 1794, duration: 839, rawStartSec: 15.93, rawEndSec: 29.91 },
  { id: 4, name: "Scene4_DeepBreathing", start: 1795, end: 2102, duration: 308, rawStartSec: 29.91, rawEndSec: 35.05 },
  { id: 5, name: "Scene5_BodyDamage", start: 2103, end: 2869, duration: 767, rawStartSec: 35.05, rawEndSec: 47.83 },
  { id: 6, name: "Scene6_ThreeRules", start: 2870, end: 3633, duration: 764, rawStartSec: 47.83, rawEndSec: 60.56 },
  { id: 7, name: "Scene7_SocialCTA", start: 3634, end: 4040, duration: 407, rawStartSec: 60.56, rawEndSec: 67.35 },
];

/**
 * Subtle BGM dropouts (dipping to near-silence right before major twists):
 * 1. Scene 1 "Galat!" twist (8.30s - 9.35s)
 * 2. Scene 5 "Matlab bina cigarette piye..." shock reveal (44.60s - 45.70s)
 */
export const WINTER_BGM_DROPOUTS = [
  {
    startSec: 8.35,
    endSec: 9.35,
    dipVolume: 0.006,
    rampSec: 0.14,
  },
  {
    startSec: 44.55,
    endSec: 45.65,
    dipVolume: 0.006,
    rampSec: 0.16,
  },
];
