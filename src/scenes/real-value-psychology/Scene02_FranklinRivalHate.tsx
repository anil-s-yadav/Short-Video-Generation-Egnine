import React from "react";
import { AbsoluteFill, OffthreadVideo, staticFile, useCurrentFrame } from "remotion";
import { SceneStage } from "../../engine";
import { RvSfx } from "./RvSfx";
import { RV_CUES, RV_SCENES } from "./timeline";

const SCENE = RV_SCENES[1];
const PUNCH_FRAME = RV_CUES.scene2PunchLocalFrame; // right on "नफ़रत"

/**
 * Scene 02 — Franklin's Bitter Rival (02_franklin_rival_hate.mp4, 1.15x)
 */
export const Scene02_FranklinRivalHate: React.FC = () => {
  const frame = useCurrentFrame();
  const videoScale = frame >= PUNCH_FRAME ? 1.10 : 1.0;

  return (
    <SceneStage mode="room" driftMode="push-in" driftScaleEnd={1.0} transitionIn={{ type: "none" }} transitionOut={{ type: "none" }}>
      <RvSfx file="whoosh.wav" from={0} durationInFrames={16} volume={0.16} />
      <RvSfx file="sub_boom.wav" from={PUNCH_FRAME} durationInFrames={32} volume={0.20} />

      <AbsoluteFill style={{ transform: `scale(${videoScale})`, transformOrigin: "55% 35%" }}>
        <OffthreadVideo
          src={staticFile(SCENE.clip)}
          muted
          style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "center 32%" }}
        />
      </AbsoluteFill>
    </SceneStage>
  );
};
