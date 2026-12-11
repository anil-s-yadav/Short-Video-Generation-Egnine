import React from "react";
import { AbsoluteFill, Easing, OffthreadVideo, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { SceneStage } from "../../engine";
import { IgnoreSfx } from "./IgnoreSfx";
import { IGNORE_PERSON_CUES, IGNORE_PERSON_SCENES } from "./timeline";

const SCENE = IGNORE_PERSON_SCENES[6];
const ICONS_REVEAL = Math.max(0, IGNORE_PERSON_CUES.scene7Strike1LocalFrame - 25);
const S1_FRAME = IGNORE_PERSON_CUES.scene7Strike1LocalFrame; // "सवाल"
const S2_FRAME = IGNORE_PERSON_CUES.scene7Strike2LocalFrame; // "शिकायत"
const S3_FRAME = IGNORE_PERSON_CUES.scene7Strike3LocalFrame; // "स्टेटस"

interface GoldStrikeIconProps {
  strikeFrame: number;
  revealFrame: number;
  children: React.ReactNode;
}

const GoldStrikeIconCard: React.FC<GoldStrikeIconProps> = ({ strikeFrame, revealFrame, children }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  if (frame < revealFrame) return null;

  const enterPop = spring({
    frame: frame - revealFrame,
    fps,
    config: { damping: 14, stiffness: 280, mass: 0.55 },
  });
  const cardScale = interpolate(enterPop, [0, 1], [0.75, 1.0]);

  const isStruck = frame >= strikeFrame;
  const strikeProgress = isStruck
    ? interpolate(frame - strikeFrame, [0, 6], [0, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
        easing: Easing.out(Easing.cubic),
      })
    : 0;

  return (
    <div
      style={{
        position: "relative",
        width: 112,
        height: 112,
        borderRadius: 24,
        backgroundColor: "rgba(12, 14, 18, 0.90)",
        border: `2.5px solid ${isStruck ? "#FFD700" : "rgba(255, 255, 255, 0.45)"}`,
        boxShadow: isStruck
          ? "0 10px 26px rgba(0, 0, 0, 0.78), 0 0 22px rgba(255, 215, 0, 0.35)"
          : "0 10px 26px rgba(0, 0, 0, 0.72)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        transform: `scale(${cardScale.toFixed(4)})`,
      }}
    >
      <div style={{ opacity: isStruck ? 0.38 : 1 }}>{children}</div>

      {isStruck && (
        <svg
          width="112"
          height="112"
          viewBox="0 0 112 112"
          style={{
            position: "absolute",
            inset: 0,
            pointerEvents: "none",
            filter: "drop-shadow(0 0 10px rgba(255, 215, 0, 0.85))",
          }}
        >
          <line
            x1="18"
            y1="94"
            x2={18 + 76 * strikeProgress}
            y2={94 - 76 * strikeProgress}
            stroke="#FFD700"
            strokeWidth="10"
            strokeLinecap="round"
          />
        </svg>
      )}
    </div>
  );
};

/**
 * Scene 07 — Walking Away Calm (07_walking_away_calm.mp4, 1.12x)
 * - 3 clean white icons (?, chat icon, status ring) struck through in gold (#FFD700)
 *   on "न कोई सवाल, न शिकायत, न कोई दुखी स्टेटस" with 3 gold swipe SFX
 * - 2.5s rule: instant 110% punch-in cut at Strike 2 (frame 220)
 */
export const Scene07_WalkingAwayCalm: React.FC = () => {
  const frame = useCurrentFrame();
  const videoScale = frame >= S2_FRAME ? 1.10 : 1.0;

  return (
    <SceneStage
      mode="room"
      driftMode="push-in"
      driftScaleEnd={1.0}
      transitionIn={{ type: "none" }}
      transitionOut={{ type: "none" }}
    >
      <IgnoreSfx file="whoosh.wav" from={0} durationInFrames={14} volume={0.16} />
      <IgnoreSfx file="gold_swipe.wav" from={S1_FRAME} durationInFrames={18} volume={0.22} />
      <IgnoreSfx file="gold_swipe.wav" from={S2_FRAME} durationInFrames={18} volume={0.22} />
      <IgnoreSfx file="gold_swipe.wav" from={S3_FRAME} durationInFrames={18} volume={0.22} />

      <AbsoluteFill
        style={{
          transform: `scale(${videoScale})`,
          transformOrigin: "62% 55%",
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

      {/* 3 crisp white minimal icons struck through in gold inside upper mobile safe zone */}
      <div
        style={{
          position: "absolute",
          top: "18.5%",
          left: 140,
          right: 140,
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          gap: 28,
          zIndex: 70,
          pointerEvents: "none",
        }}
      >
        {/* 1. Question Mark (?) Icon -> Struck on "सवाल" */}
        <GoldStrikeIconCard revealFrame={ICONS_REVEAL} strikeFrame={S1_FRAME}>
          <svg width="56" height="56" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
            <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
            <circle cx="12" cy="17.5" r="0.8" fill="#FFFFFF" stroke="none" />
            <circle cx="12" cy="12" r="10" strokeOpacity="0.4" strokeWidth="1.6" />
          </svg>
        </GoldStrikeIconCard>

        {/* 2. Chat Bubble Icon -> Struck on "शिकायत" */}
        <GoldStrikeIconCard revealFrame={ICONS_REVEAL + 6} strikeFrame={S2_FRAME}>
          <svg width="56" height="56" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
            <line x1="8.5" y1="11.5" x2="15.5" y2="11.5" />
          </svg>
        </GoldStrikeIconCard>

        {/* 3. Segmented Status Ring Icon -> Struck on "स्टेटस" */}
        <GoldStrikeIconCard revealFrame={ICONS_REVEAL + 12} strikeFrame={S3_FRAME}>
          <svg width="56" height="56" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round">
            <path d="M12 3a9 9 0 0 1 7.8 4.5" />
            <path d="M20.6 10.5a9 9 0 0 1-5.1 9.9" />
            <path d="M12 21a9 9 0 0 1-8.5-6" />
            <path d="M3.4 11.8A9 9 0 0 1 9 3.5" />
            <circle cx="12" cy="12" r="3" fill="#FFFFFF" stroke="none" />
          </svg>
        </GoldStrikeIconCard>
      </div>
    </SceneStage>
  );
};
