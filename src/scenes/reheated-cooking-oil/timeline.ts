/**
 * Exact frame-synced Hindi voiceover alignment for ReheatedCookingOilShort.
 *
 * Uses user's original unbroken `voiceover.mp3` (36.205688s @ 1.0x):
 * - Total composition frames: 2178 frames (36.30s @ 60fps)
 * - Ends seamlessly right after "kyunki..." to loop cleanly back into Scene 1!
 */
export const OIL_FPS = 60;
export const OIL_PLAYBACK_RATE = 1.0;
export const OIL_RAW_VO_SEC = 36.205688;
export const OIL_TOTAL_FRAMES = 2178; // 36.30s @ 60fps

export interface OilSceneWindow {
  id: number;
  name: string;
  start: number;
  end: number;
  duration: number;
}

export const OIL_SCENES: OilSceneWindow[] = [
  { id: 1, name: "Scene1_Hook", start: 0, end: 295, duration: 296 },
  { id: 2, name: "Scene2_IllusionVsBlast", start: 296, end: 715, duration: 420 },
  { id: 3, name: "Scene3_ToxicBreakdown", start: 716, end: 1106, duration: 391 },
  { id: 4, name: "Scene4_ArteryBlockage", start: 1107, end: 1502, duration: 396 },
  { id: 5, name: "Scene5_StreetTenXBoil", start: 1503, end: 1742, duration: 240 },
  { id: 6, name: "Scene6_ThreeRulesLoop", start: 1743, end: 2177, duration: 435 },
];

/**
 * Continuous smooth BGM without mid-track dropout cuts (zero abrupt dips).
 */
export const OIL_BGM_DROPOUTS: Array<{
  startSec: number;
  endSec: number;
  dipVolume?: number;
  rampSec?: number;
}> = [];
