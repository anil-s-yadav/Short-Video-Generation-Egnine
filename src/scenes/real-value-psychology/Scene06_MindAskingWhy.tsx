import React from "react";
import { AbsoluteFill, OffthreadVideo, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { SceneStage } from "../../engine";
import { RvSfx } from "./RvSfx";
import { HUD_UI_FONT } from "./fonts";
import { RV_CUES, RV_SCENES } from "./timeline";

const SCENE = RV_SCENES[5];
const PUNCH_FRAME = RV_CUES.scene6PunchLocalFrame; // right on "सवाल पूछता है"

/**
 * Scene 06 — Mind Asking Why (06_mind_asking_why.mp4, 1.18x)
 */
export const Scene06_MindAskingWhy: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const isPunched = frame >= PUNCH_FRAME;
  const videoScale = isPunched ? 1.10 : 1.0;

  const rel = Math.max(0, frame - PUNCH_FRAME);
  const pop = isPunched ? spring({ frame: rel, fps, config: { damping: 14, stiffness: 320, mass: 0.5 } }) : 0;
  const badgeScale = interpolate(pop, [0, 1], [0.85, 1.0]);

  return (
    <SceneStage mode="room" driftMode="push-in" driftScaleEnd={1.0} transitionIn={{ type: "none" }} transitionOut={{ type: "none" }}>
      <RvSfx file="whoosh.wav" from={0} durationInFrames={16} volume={0.16} />
      <RvSfx file="pop.mp3" from={PUNCH_FRAME} durationInFrames={18} volume={0.22} />

      <AbsoluteFill style={{ transform: `scale(${videoScale})`, transformOrigin: "center 35%" }}>
        <OffthreadVideo
          src={staticFile(SCENE.clip)}
          muted
          style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "center center" }}
        />
      </AbsoluteFill>

      {isPunched && (
        <div
          style={{
            position: "absolute",
            top: "18.2%",
            left: 140,
            right: 140,
            display: "flex",
            justifyContent: "center",
            pointerEvents: "none",
            zIndex: 65,
            transform: `scale(${badgeScale.toFixed(4)})`,
          }}
        >
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 10,
              padding: "10px 24px",
              borderRadius: 999,
              backgroundColor: "rgba(14, 10, 12, 0.90)",
              border: "2.5px solid #FF2A2A",
              boxShadow: "0 10px 26px rgba(0, 0, 0, 0.78), 0 0 22px rgba(255, 42, 42, 0.35)",
            }}
          >
            <span style={{ fontFamily: HUD_UI_FONT, fontWeight: 900, fontSize: 28, letterSpacing: "0.08em", color: "#FFFFFF" }}>
              WHY AM I HELPING?
            </span>
          </div>
        </div>
      )}
    </SceneStage>
  );
};
