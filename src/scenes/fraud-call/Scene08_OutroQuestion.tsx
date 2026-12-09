import React from "react";
import { AbsoluteFill, OffthreadVideo, staticFile } from "remotion";
import { FocalSpotlight, PunchZoom, SceneStage } from "../../engine";
import { FraudSfx } from "./FraudSfx";
import { FRAUD_CALL_SCENES } from "./timeline";

const SCENE = FRAUD_CALL_SCENES[7];

/**
 * Scene 08 — Outro Question ("क्या आपके पास भी ऐसे कॉल्स आते हैं?")
 * - Clean tight push-in (1.07 -> 1.11)
 * - ZERO top badges — only crisp bottom captions + chime.wav for instant replay loop
 */
export const Scene08_OutroQuestion: React.FC = () => {
  return (
    <SceneStage
      mode="room"
      driftMode="push-in"
      driftScaleEnd={1.0}
      transitionIn={{ type: "none" }}
      transitionOut={{ type: "none" }}
    >
      <FraudSfx file="chime.wav" from={2} durationInFrames={24} volume={0.16} />

      <AbsoluteFill>
        <PunchZoom
          transformOrigin="center 30%"
          keyframes={[
            { frame: 0, scale: 1.05 },
            { frame: SCENE.durationFrames - 1, scale: 1.05 },
          ]}
        >
          <OffthreadVideo
            src={staticFile(SCENE.clip)}
            playbackRate={1.0}
            muted
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              objectPosition: "center 28%",
            }}
          />
        </PunchZoom>
        <FocalSpotlight innerRadiusPct={42} edgeOpacity={0.54} tintColor="8, 16, 20" />
      </AbsoluteFill>
    </SceneStage>
  );
};
