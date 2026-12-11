import rawTimeline from "../../data/real_value_timeline.json";

export interface RvTimelineScene {
  id: number;
  name: string;
  clip: string;
  startFrame: number;
  endFrame: number;
  durationFrames: number;
  startSec: number;
  endSec: number;
}

export interface RvCaptionWord {
  word: string;
  cleanWord: string;
  startSec: number;
  endSec: number;
  startFrame: number;
  endFrame: number;
  highlightColor: string | null;
}

export interface RvCaptionChunk {
  id: number;
  sceneId: number;
  text: string;
  startSec: number;
  endSec: number;
  startFrame: number;
  endFrame: number;
  words: RvCaptionWord[];
}

export interface RvCues {
  scene1PunchLocalFrame: number;
  scene2PunchLocalFrame: number;
  scene3PunchLocalFrame: number;
  scene4BadgeLocalFrame: number;
  scene4BadgeGlobalFrame: number;
  scene5BeatShiftGlobalFrame: number;
  scene5ClashLocalFrame: number;
  scene5RightLabelLocalFrame: number;
  scene6PunchLocalFrame: number;
  scene7PunchLocalFrame: number;
  scene8ShareLocalFrame: number;
  scene9BeatShiftGlobalFrame: number;
  scene9FailLocalFrame: number;
  scene9FailGlobalFrame: number;
  scene10PunchLocalFrame: number;
  scene11LoopHookLocalFrame: number;
  totalDurationSec: number;
  totalFrames: number;
}

export const RV_FPS = rawTimeline.fps;
export const RV_TOTAL_FRAMES = rawTimeline.totalFrames;
export const RV_AUDIO_SRC = rawTimeline.audioFile;
export const RV_CUES = rawTimeline.cues as RvCues;
export const RV_SCENES = rawTimeline.scenes as RvTimelineScene[];
export const RV_CAPTIONS = rawTimeline.captions as RvCaptionChunk[];
