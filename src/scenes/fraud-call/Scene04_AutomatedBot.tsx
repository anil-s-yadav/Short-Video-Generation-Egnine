import React from "react";
import {
  AbsoluteFill,
  OffthreadVideo,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { FocalSpotlight, PunchZoom, SceneStage } from "../../engine";
import { FraudSfx } from "./FraudSfx";
import { HUD_UI_FONT } from "./fonts";
import { FRAUD_CALL_SCENES } from "./timeline";

const SCENE = FRAUD_CALL_SCENES[3];

/**
 * Scene 04 — Automated Bot Reveal ("असल में दूसरी तरफ़ कोई इंसान नहीं, बल्कि एक ऑटोमेटेड बॉट होता है")
 * - Slow intimidating push-in 1.07 -> 1.12
 * - Top-center dark-tech pill "🤖 AUTOMATED BOT" with glowing red border, synced with bot_hum.wav
 */
export const Scene04_AutomatedBot: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const pop = spring({
    frame,
    fps,
    config: { damping: 14, stiffness: 250, mass: 0.7 },
  });
  const badgeScale = interpolate(pop, [0, 1], [0.85, 1]);
  const borderGlow = 0.55 + 0.35 * Math.sin(frame * 0.28);

  return (
    <SceneStage
      mode="room"
      driftMode="push-in"
      driftScaleEnd={1.0}
      transitionIn={{ type: "none" }}
      transitionOut={{ type: "none" }}
    >
      <FraudSfx file="whoosh.wav" from={0} durationInFrames={12} volume={0.15} />
      <FraudSfx file="bot_hum.wav" from={2} durationInFrames={30} volume={0.18} />

      <AbsoluteFill>
        <PunchZoom
          transformOrigin="center 42%"
          keyframes={[
            { frame: 0, scale: 1.07 },
            { frame: SCENE.durationFrames - 1, scale: 1.12 },
          ]}
        >
          <OffthreadVideo
            src={staticFile(SCENE.clip)}
            playbackRate={1.05}
            muted
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
            }}
          />
        </PunchZoom>
        <FocalSpotlight innerRadiusPct={40} edgeOpacity={0.58} tintColor="16, 6, 8" />
      </AbsoluteFill>

      {/* Top-center dark-tech pill at y: 18% */}
      <div
        style={{
          position: "absolute",
          top: "18%",
          left: 140,
          right: 140,
          display: "flex",
          justifyContent: "center",
          zIndex: 62,
          pointerEvents: "none",
          transform: `scale(${badgeScale.toFixed(4)})`,
          opacity: interpolate(frame, [0, 4], [0, 1], { extrapolateRight: "clamp" }),
        }}
      >
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 14,
            backgroundColor: "rgba(10, 14, 22, 0.88)",
            border: "3px solid #FF3B30",
            borderRadius: 18,
            padding: "12px 30px",
            boxShadow: `0 12px 32px rgba(0, 0, 0, 0.85), 0 0 26px rgba(255, 59, 48, ${borderGlow.toFixed(
              2
            )})`,
          }}
        >
          <span style={{ fontSize: 38, lineHeight: 1 }}>🤖</span>
          <span
            style={{
              fontFamily: HUD_UI_FONT,
              fontWeight: 900,
              fontSize: 38,
              letterSpacing: "1.6px",
              color: "#FFFFFF",
              whiteSpace: "nowrap",
            }}
          >
            AUTOMATED BOT
          </span>
        </div>
      </div>
    </SceneStage>
  );
};
