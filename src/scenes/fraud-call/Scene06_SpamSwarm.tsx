import React from "react";
import {
  AbsoluteFill,
  Easing,
  OffthreadVideo,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { FocalSpotlight, ImpactFlash, PunchZoom, SceneStage } from "../../engine";
import { FraudSfx } from "./FraudSfx";
import { HUD_UI_FONT } from "./fonts";
import { FRAUD_CALL_SCENES } from "./timeline";

const SCENE = FRAUD_CALL_SCENES[5];
const SWARM_CUT_FRAME = 24; // right as "स्पैम और स्कैम कॉल्स" kicks in (~0.80s)

/**
 * Scene 06 — Spam Swarm ("और आपका नंबर स्पैम और स्कैम कॉल्स की लिस्ट में चला जाता है")
 * - Quick shock cutaway (06_man_shock.mp4) -> instant swarm burst (06_spam_swarm.mp4)
 * - Fast odometer counter badge rapidly counting 1 -> 50+ inside pulsing red pill `⚠️ 50+ SPAM CALLS`
 * - Synced with spam_pings.wav (vol 0.20)
 */
export const Scene06_SpamSwarm: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const pop = spring({
    frame,
    fps,
    config: { damping: 13, stiffness: 280, mass: 0.6 },
  });

  // Rapid odometer count 1 -> 50 across frames 4..54, displaying 50+ on lock
  const progress = interpolate(frame, [4, 54], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.quad),
  });
  const countNum = Math.min(50, Math.max(1, Math.round(1 + 49 * progress)));
  const countLabel = frame >= 52 ? "50+" : String(countNum);
  const pulse = 1 + 0.032 * Math.sin(frame * 0.45);
  const scale = interpolate(pop, [0, 1], [0.84, 1]) * pulse;

  return (
    <SceneStage
      mode="room"
      driftMode="push-in"
      driftScaleEnd={1.0}
      shakeAtFrame={[{ frame: SWARM_CUT_FRAME, intensity: 4, durationFrames: 3 }]}
      transitionIn={{ type: "none" }}
      transitionOut={{ type: "none" }}
    >
      <FraudSfx file="whoosh.wav" from={0} durationInFrames={10} volume={0.15} />
      <FraudSfx file="spam_pings.wav" from={SWARM_CUT_FRAME - 4} durationInFrames={42} volume={0.2} />

      <ImpactFlash atFrame={SWARM_CUT_FRAME} durationFrames={4} color="#FF3B30" peakOpacity={0.32} />

      {/* Shot A: Quick shocked reaction on "और आपका नंबर" */}
      {frame < SWARM_CUT_FRAME && (
        <AbsoluteFill>
          <PunchZoom
            transformOrigin="center 42%"
            keyframes={[
              { frame: 0, scale: 1.07 },
              { frame: SWARM_CUT_FRAME, scale: 1.11 },
            ]}
          >
            <OffthreadVideo
              src={staticFile("fraud-call/clips/06_man_shock.mp4")}
              playbackRate={1.1}
              muted
              style={{ width: "100%", height: "100%", objectFit: "cover" }}
            />
          </PunchZoom>
        </AbsoluteFill>
      )}

      {/* Shot B: Spam call hologram swarm eruption on "स्पैम और स्कैम कॉल्स" */}
      <Sequence from={SWARM_CUT_FRAME} durationInFrames={SCENE.durationFrames - SWARM_CUT_FRAME} layout="none">
        <AbsoluteFill>
          <PunchZoom
            transformOrigin="center 42%"
            keyframes={[
              { frame: 0, scale: 1.07 },
              { frame: SCENE.durationFrames - SWARM_CUT_FRAME - 1, scale: 1.14 },
            ]}
          >
            <OffthreadVideo
              src={staticFile(SCENE.clip)}
              playbackRate={1.15}
              muted
              style={{ width: "100%", height: "100%", objectFit: "cover" }}
            />
          </PunchZoom>
        </AbsoluteFill>
      </Sequence>

      <FocalSpotlight innerRadiusPct={40} edgeOpacity={0.58} tintColor="20, 6, 8" />

      {/* Top-center pulsing odometer counter pill at y: 18% */}
      <div
        style={{
          position: "absolute",
          top: "18%",
          left: 140,
          right: 140,
          display: "flex",
          justifyContent: "center",
          zIndex: 65,
          pointerEvents: "none",
          transform: `scale(${scale.toFixed(4)})`,
          opacity: interpolate(frame, [0, 3], [0, 1], { extrapolateRight: "clamp" }),
        }}
      >
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 14,
            backgroundColor: "rgba(10, 14, 22, 0.90)",
            border: "3.5px solid #FF3B30",
            borderRadius: 999,
            padding: "12px 30px",
            boxShadow:
              "0 12px 32px rgba(0, 0, 0, 0.85), 0 0 28px rgba(255, 59, 48, 0.55)",
          }}
        >
          <span style={{ fontSize: 38, lineHeight: 1 }}>⚠️</span>
          <span
            style={{
              fontFamily: HUD_UI_FONT,
              fontWeight: 900,
              fontSize: 40,
              letterSpacing: "1px",
              color: "#FFFFFF",
              fontVariantNumeric: "tabular-nums",
              whiteSpace: "nowrap",
            }}
          >
            <span style={{ color: "#FF3B30" }}>{countLabel}</span> SPAM CALLS
          </span>
        </div>
      </div>
    </SceneStage>
  );
};
