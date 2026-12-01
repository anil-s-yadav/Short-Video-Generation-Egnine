/**
 * Locked exact-millisecond Hindi voiceover alignment for ElectricWireShort.
 * - Uses public/electric-wire/voiceover-synced.mp3 built cleanly from voiceover.mp3:
 *     - 0.00s..54.76s @ 1.20x (45.63s)
 *     - 0.22s silence micro-beat before "क्योंकि"
 *     - 55.12s..55.52s ("क्योंकि") @ 0.92x (~0.40s breathing tail)
 *     - 0.12s (~7 frame) safety silence pad -> ends cleanly at 46.37s (2782 frames @ 60fps)
 * - Every cut and caption timestamp below comes directly from FFmpeg silencedetect on voiceover-synced.mp3.
 */
export const ELECTRIC_WIRE_FPS = 60;
export const ELECTRIC_WIRE_PLAYBACK_RATE = 1.0; // Speed curve already sample-aligned in voiceover-synced.mp3
export const ELECTRIC_WIRE_TOTAL_FRAMES = 2782; // 46.37s @ 60fps

export const voSecToFrame = (timelineSec: number): number =>
  Math.round(timelineSec * ELECTRIC_WIRE_FPS);

export interface SceneWindow {
  id: number;
  name: string;
  start: number;
  end: number;
  duration: number;
}

export const ELECTRIC_WIRE_SCENES: SceneWindow[] = [
  { id: 1, name: "Scene1_Hook", start: 0, end: 275, duration: 276 },
  { id: 2, name: "Scene2_PanicRun", start: 276, end: 597, duration: 322 },
  { id: 3, name: "Scene3_VoltageRings", start: 598, end: 1069, duration: 472 },
  { id: 4, name: "Scene4_CuriosityParadox", start: 1070, end: 1395, duration: 326 },
  { id: 5, name: "Scene5_BirdPhysics", start: 1396, end: 1894, duration: 499 },
  { id: 6, name: "Scene6_StepVoltage", start: 1895, end: 2418, duration: 524 },
  { id: 7, name: "Scene7_ShuffleLoop", start: 2419, end: 2781, duration: 363 },
];

/**
 * BGM silence drop right before & on "Is step voltage se..." reveal (~36.38s timeline).
 */
export const ELECTRIC_WIRE_BGM_DROPOUTS = [
  {
    startSec: 36.15,
    endSec: 37.5,
    dipVolume: 0.005,
    rampSec: 0.14,
  },
];
