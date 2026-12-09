import React from "react";
import { AbsoluteFill, OffthreadVideo, staticFile, useCurrentFrame } from "remotion";
import { FocalSpotlight, PunchZoom, SceneStage } from "../../engine";
import { FraudSfx } from "./FraudSfx";
import { FRAUD_CALL_SCENES } from "./timeline";

const SCENE = FRAUD_CALL_SCENES[2];

/**
 * Scene 03 — Smart Trap ("और यहीं एक स्मार्ट जाल में फँस जाते हैं")
 * - Fast energetic zoom 1.07 -> 1.14
 * - 2-frame red flash impact + trap_snap.wav (no extra overlay clutter)
 */
export const Scene03_SmartTrap: React.FC = () => {
  const frame = useCurrentFrame();

  return (
    <SceneStage
      mode="room"
      driftMode="push-in"
      driftScaleEnd={1.0}
      shakeAtFrame={[{ frame: 1, intensity: 4.5, durationFrames: 4 }]}
      transitionIn={{ type: "none" }}
      transitionOut={{ type: "none" }}
    >
      <FraudSfx file="whoosh.wav" from={0} durationInFrames={10} volume={0.15} />
      <FraudSfx file="trap_snap.wav" from={1} durationInFrames={14} volume={0.24} />

      {/* Crisp 2-frame red flash impact */}
      {frame < 2 && (
        <AbsoluteFill
          style={{
            backgroundColor: "#FF3B30",
            opacity: frame === 0 ? 0.5 : 0.32,
            pointerEvents: "none",
            zIndex: 80,
          }}
        />
      )}

      <AbsoluteFill>
        <PunchZoom
          transformOrigin="center 42%"
          keyframes={[
            { frame: 0, scale: 1.07 },
            { frame: SCENE.durationFrames - 1, scale: 1.14 },
          ]}
        >
          <OffthreadVideo
            src={staticFile(SCENE.clip)}
            playbackRate={1.25}
            muted
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
            }}
          />
        </PunchZoom>
        <FocalSpotlight innerRadiusPct={40} edgeOpacity={0.56} tintColor="16, 6, 8" />
      </AbsoluteFill>
    </SceneStage>
  );
};
