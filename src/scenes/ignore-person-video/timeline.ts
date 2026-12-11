import rawTimeline from "../../data/ignore_person_timeline.json";

export interface IgnoreTimelineScene {
  id: number;
  name: string;
  clip: string;
  startFrame: number;
  endFrame: number;
  durationFrames: number;
  startSec: number;
  endSec: number;
}

export interface IgnoreCaptionWord {
  word: string;
  cleanWord: string;
  startSec: number;
  endSec: number;
  startFrame: number;
  endFrame: number;
  highlightColor: string | null;
}

export interface IgnoreCaptionChunk {
  id: number;
  sceneId: number;
  text: string;
  startSec: number;
  endSec: number;
  startFrame: number;
  endFrame: number;
  words: IgnoreCaptionWord[];
}

export interface IgnoreCues {
  scene1PunchGlobalFrame: number;
  scene1PunchLocalFrame: number;
  scene3Bubble1LocalFrame: number;
  scene3Bubble2LocalFrame: number;
  scene3Bubble3LocalFrame: number;
  scene4PunchGlobalFrame: number;
  scene4PunchLocalFrame: number;
  scene5BeatShiftGlobalFrame: number;
  scene5BlockSlamGlobalFrame: number;
  scene5BlockSlamLocalFrame: number;
  scene6BeatShiftGlobalFrame: number;
  scene6PunchLocalFrame: number;
  scene7Strike1LocalFrame: number;
  scene7Strike2LocalFrame: number;
  scene7Strike3LocalFrame: number;
  scene8PunchGlobalFrame: number;
  scene8PunchLocalFrame: number;
  scene8TensionWordFrame: number;
  totalDurationSec: number;
  totalFrames: number;
}

export const IGNORE_PERSON_FPS = rawTimeline.fps;
export const IGNORE_PERSON_TOTAL_FRAMES = rawTimeline.totalFrames;
export const IGNORE_PERSON_AUDIO_SRC = rawTimeline.audioFile;
export const IGNORE_PERSON_CUES = rawTimeline.cues as IgnoreCues;
export const IGNORE_PERSON_SCENES = rawTimeline.scenes as IgnoreTimelineScene[];
export const IGNORE_PERSON_CAPTIONS = rawTimeline.captions as IgnoreCaptionChunk[];
