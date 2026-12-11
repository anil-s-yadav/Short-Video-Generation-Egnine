import React from "react";
import { AbsoluteFill, OffthreadVideo, staticFile, useCurrentFrame } from "remotion";
import { SceneStage } from "../../engine";
import { RvSfx } from "./RvSfx";
import { RV_CUES, RV_SCENES } from "./timeline";

const SCENE = RV_SCENES[10];
const LOOP_FRAME = RV_CUES.scene11LoopHookLocalFrame; // right on "मत भूलना कि"

/**
 * Scene 11 — Gave Too Much Loop Hook (11_gave_too_much_loop.mp4, 1.15x)
 * - 110% instant scale punch-in right on "मत भूलना कि" with sub_boom.wav
 * - ZERO fade-out or end padding at EOF (3198) -> crisp 0ms hard cut right after "कि" straight back into Frame 0 "किसी को".
 */
export const Scene11_GaveTooMuchLoop: React.FC = () => {
  const frame = useCurrentFrame();
  const isLoopHook = frame >= LOOP_FRAME;
  // Tight punch on glowing open hands pouring golden dust onto wet asphalt (eliminates belly mini-person artifact cleanly)
  const videoScale = isLoopHook ? 2.24 : 2.14;

  // Bounded strictly within scene remaining frames so zero SFX tail leaks past EOF
  const remaining = Math.max(1, SCENE.durationFrames - LOOP_FRAME);

  return (
    <SceneStage mode="room" driftMode="push-in" driftScaleEnd={1.0} transitionIn={{ type: "none" }} transitionOut={{ type: "none" }}>
      <RvSfx file="whoosh.wav" from={0} durationInFrames={16} volume={0.14} />
      <RvSfx file="sub_boom.wav" from={LOOP_FRAME} durationInFrames={remaining} volume={0.22} />

      <AbsoluteFill style={{ transform: `scale(${videoScale})`, transformOrigin: "center 99.5%" }}>
        <OffthreadVideo
          src={staticFile(SCENE.clip)}
          muted
          style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "center bottom" }}
        />
      </AbsoluteFill>
    </SceneStage>
  );
};
