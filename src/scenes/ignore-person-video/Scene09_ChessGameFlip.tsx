import React from "react";
import { AbsoluteFill, OffthreadVideo, staticFile, useCurrentFrame } from "remotion";
import { SceneStage } from "../../engine";
import { IgnoreSfx } from "./IgnoreSfx";
import { IGNORE_PERSON_SCENES } from "./timeline";

const SCENE = IGNORE_PERSON_SCENES[8];
// Baked speed ramp hits red-king knock-over slow-mo impact around frame 116 -> punch-in right on "पलट जाएगा"
const CLACK_FRAME = 114;
const PUNCH_FRAME = 122;

/**
 * Scene 09 — Chess Game Flip Loop Ending (09_chess_game_flip.mp4, 1.35x -> 0.75x)
 * - Clean impactful chess knock-over synced with chess_clack.wav & instant 110% punch-in cut (>2.5s rule)
 * - ZERO audio/video fade-out on final frame: hard-cuts cleanly right after "कि" back to Frame 0 ("जब")
 */
export const Scene09_ChessGameFlip: React.FC = () => {
  const frame = useCurrentFrame();
  const videoScale = frame >= PUNCH_FRAME ? 1.10 : 1.0;

  return (
    <SceneStage
      mode="room"
      driftMode="push-in"
      driftScaleEnd={1.0}
      transitionIn={{ type: "none" }}
      transitionOut={{ type: "none" }}
    >
      <IgnoreSfx file="whoosh.wav" from={0} durationInFrames={14} volume={0.16} />
      <IgnoreSfx file="chess_clack.wav" from={CLACK_FRAME} durationInFrames={45} volume={0.26} />

      <AbsoluteFill
        style={{
          transform: `scale(${videoScale})`,
          transformOrigin: "center 48%",
        }}
      >
        <OffthreadVideo
          src={staticFile(SCENE.clip)}
          muted
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            objectPosition: "center center",
          }}
        />
      </AbsoluteFill>
    </SceneStage>
  );
};
