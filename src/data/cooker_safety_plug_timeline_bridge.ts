import timelineJson from "./cooker_safety_plug_timeline.json";

export interface CookerSfxCue {
  atSec: number;
  file: string;
  volume: number;
}

export interface CookerShotWindow {
  sceneId: string;
  startFrame: number;
  endFrame: number;
}

const sfxCues: CookerSfxCue[] = timelineJson.shots.flatMap((sh) =>
  (sh.sfxCues ?? []).map((c) => ({
    atSec: Number(c.atSec),
    file: String(c.file),
    volume: Number(c.volume ?? 0.16),
  }))
);

const shots: CookerShotWindow[] = timelineJson.shots.map((sh) => ({
  sceneId: sh.sceneId,
  startFrame: sh.startFrame,
  endFrame: sh.endFrame,
}));

export default {
  fps: timelineJson.fps,
  totalFrames: timelineJson.totalFrames,
  voiceFile: timelineJson.audio.voiceFile,
  shots,
  sfxCues,
};
