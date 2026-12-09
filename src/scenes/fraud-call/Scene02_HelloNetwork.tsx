import React from "react";
import { AbsoluteFill, OffthreadVideo, interpolate, staticFile, useCurrentFrame } from "remotion";
import { FocalSpotlight, PunchZoom, SceneStage } from "../../engine";
import { FraudSfx } from "./FraudSfx";
import { HUD_UI_FONT } from "./fonts";
import { FRAUD_CALL_SCENES } from "./timeline";

const SCENE = FRAUD_CALL_SCENES[1];

/**
 * Scene 02 — Network Myth ("ज़्यादातर लोग इसे नेटवर्क की दिक्कत समझकर बार-बार 'हेलो-हेलो' बोलते हैं")
 * - Smooth zoom 1.07 -> 1.11
 * - Compact top-left pill with blinking red 1-bar signal icon ("Weak Signal?")
 */
export const Scene02_HelloNetwork: React.FC = () => {
  const frame = useCurrentFrame();
  const blinkOn = Math.floor(frame / 8) % 2 === 0;
  const enterOp = interpolate(frame, [0, 5], [0, 1], { extrapolateRight: "clamp" });

  return (
    <SceneStage
      mode="room"
      driftMode="push-in"
      driftScaleEnd={1.0}
      transitionIn={{ type: "none" }}
      transitionOut={{ type: "none" }}
    >
      <FraudSfx file="whoosh.wav" from={0} durationInFrames={12} volume={0.15} />

      <AbsoluteFill>
        <PunchZoom
          transformOrigin="center 42%"
          keyframes={[
            { frame: 0, scale: 1.07 },
            { frame: SCENE.durationFrames - 1, scale: 1.11 },
          ]}
        >
          <OffthreadVideo
            src={staticFile(SCENE.clip)}
            playbackRate={1.12}
            muted
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
            }}
          />
        </PunchZoom>
        <FocalSpotlight innerRadiusPct={42} edgeOpacity={0.54} tintColor="10, 14, 24" />
      </AbsoluteFill>

      {/* Compact top-left blinking 1-bar signal pill inside safe zone */}
      <div
        style={{
          position: "absolute",
          top: "14%",
          left: 56,
          zIndex: 62,
          pointerEvents: "none",
          opacity: enterOp,
        }}
      >
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 14,
            backgroundColor: "rgba(10, 14, 22, 0.88)",
            border: "2.5px solid rgba(255, 59, 48, 0.85)",
            borderRadius: 16,
            padding: "10px 22px",
            boxShadow: "0 10px 26px rgba(0, 0, 0, 0.78)",
          }}
        >
          <svg width="32" height="28" viewBox="0 0 32 28" fill="none">
            <rect
              x="2"
              y="18"
              width="5"
              height="8"
              rx="1.5"
              fill={blinkOn ? "#FF3B30" : "rgba(255, 59, 48, 0.32)"}
            />
            <rect x="10" y="13" width="5" height="13" rx="1.5" fill="rgba(148, 163, 184, 0.28)" />
            <rect x="18" y="8" width="5" height="18" rx="1.5" fill="rgba(148, 163, 184, 0.28)" />
            <rect x="26" y="2" width="5" height="24" rx="1.5" fill="rgba(148, 163, 184, 0.28)" />
          </svg>
          <span
            style={{
              fontFamily: HUD_UI_FONT,
              fontWeight: 800,
              fontSize: 32,
              letterSpacing: "0.4px",
              color: "#FFFFFF",
              whiteSpace: "nowrap",
            }}
          >
            Weak Signal?
          </span>
        </div>
      </div>
    </SceneStage>
  );
};
