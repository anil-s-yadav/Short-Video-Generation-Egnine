import React from "react";
import { AbsoluteFill, Sequence } from "remotion";
import timelineData from "../../data/cooker_safety_plug_timeline_bridge";
import { cookerSafetyPlugRegistry } from "../../scenes/cooker-safety-plug/registry";
import { MasterAudioTrack } from "./MasterAudioTrack";

export const COOKER_SAFETY_PLUG_FPS = timelineData.fps;
export const COOKER_SAFETY_PLUG_TOTAL_FRAMES = timelineData.totalFrames;

/**
 * CookerSafetyPlugShort — Full 92.02s (2761f @ 30fps, 1080x1920)
 * 2.5D Living Diorama explainer sequencing all 12 approved scenes + MasterAudioTrack.
 */
export const CookerSafetyPlugShort: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: "#06070A", overflow: "hidden" }}>
      <MasterAudioTrack />

      {timelineData.shots.map((shot) => {
        const SceneComponent = cookerSafetyPlugRegistry.scenes[shot.sceneId];
        if (!SceneComponent) return null;
        return (
          <Sequence
            key={shot.sceneId}
            from={shot.startFrame}
            durationInFrames={Math.max(1, shot.endFrame - shot.startFrame)}
          >
            <SceneComponent />
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};
