import React from "react";
import { AbsoluteFill, OffthreadVideo, staticFile, useCurrentFrame } from "remotion";
import { SceneStage } from "../../engine";
import { RvSfx } from "./RvSfx";
import { RV_CUES, RV_SCENES } from "./timeline";

const SCENE = RV_SCENES[2];
const PUNCH_FRAME = RV_CUES.scene3PunchLocalFrame; // right on "उधार माँगी"

/**
 * Scene 03 — Rare Book Request (03_franklin_rare_book.mp4, 1.15x)
 */
export const Scene03_FranklinRareBook: React.FC = () => {
  const frame = useCurrentFrame();
  const videoScale = frame >= PUNCH_FRAME ? 1.10 : 1.0;

  return (
    <SceneStage mode="room" driftMode="push-in" driftScaleEnd={1.0} transitionIn={{ type: "none" }} transitionOut={{ type: "none" }}>
      <RvSfx file="whoosh.wav" from={0} durationInFrames={16} volume={0.16} />
      <RvSfx file="chime.wav" from={PUNCH_FRAME} durationInFrames={34} volume={0.18} />

      <AbsoluteFill style={{ transform: `scale(${videoScale})`, transformOrigin: "center 55%" }}>
        <OffthreadVideo
          src={staticFile(SCENE.clip)}
          muted
          style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "center center" }}
        />
      </AbsoluteFill>
    </SceneStage>
  );
};
