import timelineData from "../../data/fraud_call_timeline.json";
import { TimelineCaptionChunk } from "./FraudCaptions";

export interface FraudSceneWindow {
  id: number;
  name: string;
  clip: string;
  startFrame: number;
  endFrame: number;
  durationFrames: number;
  startSec: number;
  endSec: number;
}

export const FRAUD_CALL_FPS = timelineData.fps;
export const FRAUD_CALL_TOTAL_FRAMES = timelineData.totalFrames;
export const FRAUD_CALL_TOTAL_SEC = timelineData.totalDurationSec;
export const FRAUD_CALL_AUDIO_SRC = timelineData.audioFile;
export const FRAUD_CALL_SCENES: FraudSceneWindow[] = timelineData.scenes;
export const FRAUD_CALL_CUES = timelineData.cues;
export const FRAUD_CALL_CAPTIONS: TimelineCaptionChunk[] =
  timelineData.captions as TimelineCaptionChunk[];
