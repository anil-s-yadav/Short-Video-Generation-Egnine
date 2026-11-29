/**
 * Exact 1.0x frame-synced Hindi voiceover alignment for ThePainkillerTrapShort.
 *
 * Raw VO duration (`public/The_Painkiller_Trap/voiceover.mp3`): 34.272625s @ 1.0x.
 * Total composition frames: 2046 frames (34.10s @ 60fps), sharp loop cut right as "kyunki..." finishes.
 */
export const PK_FPS = 60;
export const PK_PLAYBACK_RATE = 1.0;
export const PK_RAW_VO_SEC = 34.272625;
export const PK_TOTAL_FRAMES = 2046; // 34.10s @ 60fps (sharp end cut on "kyunki")

export interface PainkillerSceneWindow {
  id: number;
  name: string;
  start: number;
  end: number;
  duration: number;
}

export const PK_SCENES: PainkillerSceneWindow[] = [
  { id: 1, name: "Scene1_Hook", start: 0, end: 235, duration: 236 },
  { id: 2, name: "Scene2_ReliefIllusion", start: 236, end: 617, duration: 382 },
  { id: 3, name: "Scene3_VesselPinch", start: 618, end: 1071, duration: 454 },
  { id: 4, name: "Scene4_FiltersDying", start: 1072, end: 1654, duration: 583 },
  { id: 5, name: "Scene5_SmartRulesLoop", start: 1655, end: 2045, duration: 391 },
];

/**
 * Smooth continuous background music with zero abrupt 1-second dropout cuts.
 */
export const PK_BGM_DROPOUTS: Array<{
  startSec: number;
  endSec: number;
  dipVolume?: number;
  rampSec?: number;
}> = [];
