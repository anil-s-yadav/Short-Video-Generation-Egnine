import React from "react";
import {
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { montserratFont } from "../paper/fonts";

export interface OpenLoopPillProps {
  /** Amber open-loop prompt (displayed without extra clutter) */
  questionText: string;
  /** Emerald resolved payoff text */
  answerText: string;
  /** Manual state control (overridden if `revealAtFrame` is provided) */
  isRevealed?: boolean;
  /** Automatically triggers spring flip + glow when `frame >= revealAtFrame` */
  revealAtFrame?: number;
  /** Distance from top edge in px (clear of YT Shorts chrome) */
  topPx?: number;
  zIndex?: number;
}

/**
 * OpenLoopPill — Persistent top-center curiosity progress pill:
 * `? QUESTION` (amber/yellow) flips smoothly with spring scale + glow into `✓ ANSWER` (emerald).
 */
export const OpenLoopPill: React.FC<OpenLoopPillProps> = ({
  questionText,
  answerText,
  isRevealed = false,
  revealAtFrame,
  topPx = 108,
  zIndex = 84,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const revealed =
    revealAtFrame !== undefined ? frame >= revealAtFrame : isRevealed;

  const flipFrame =
    revealAtFrame !== undefined ? Math.max(0, frame - revealAtFrame) : 999;

  const flipSpring = revealed
    ? spring({
        frame: flipFrame,
        fps,
        config: { damping: 13, stiffness: 200, mass: 0.6 },
      })
    : 0;

  const popScale = revealed
    ? interpolate(flipSpring, [0, 0.5, 1], [0.92, 1.12, 1.0])
    : 1;
  const glowStrength = revealed
    ? interpolate(flipSpring, [0, 0.5, 1], [0.25, 0.85, 0.45])
    : 0.35;

  const borderColor = revealed ? "#10B981" : "#FACC15";
  const badgeBg = revealed ? "#10B981" : "#FACC15";
  const badgeIcon = revealed ? "✓" : "?";
  const label = revealed ? answerText : questionText;

  return (
    <div
      style={{
        position: "absolute",
        top: topPx,
        left: 0,
        right: 0,
        display: "flex",
        justifyContent: "center",
        pointerEvents: "none",
        zIndex,
        perspective: 700,
      }}
    >
      <div
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: 12,
          padding: "10px 24px 10px 12px",
          borderRadius: 999,
          backgroundColor: "rgba(12, 14, 18, 0.88)",
          border: `2.5px solid ${borderColor}`,
          boxShadow: `0 10px 26px rgba(0, 0, 0, 0.58), 0 0 ${Math.round(18 + glowStrength * 22)}px ${borderColor}${Math.round(glowStrength * 140)
            .toString(16)
            .padStart(2, "0")}`,
          transform: `rotateX(${(revealed ? interpolate(flipSpring, [0, 1], [-82, 0]) : 0).toFixed(2)}deg) scale(${popScale.toFixed(4)})`,
          backfaceVisibility: "hidden",
        }}
      >
        <span
          style={{
            width: 34,
            height: 34,
            borderRadius: "50%",
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: badgeBg,
            color: "#0A0D10",
            fontFamily: `${montserratFont}, sans-serif`,
            fontWeight: 900,
            fontSize: 22,
          }}
        >
          {badgeIcon}
        </span>
        <span
          style={{
            fontFamily: `${montserratFont}, sans-serif`,
            fontWeight: 900,
            fontSize: 24,
            letterSpacing: "0.08em",
            textTransform: "uppercase",
            color: revealed ? "#A7F3D0" : "#FEF08A",
            whiteSpace: "nowrap",
          }}
        >
          {label}
        </span>
      </div>
    </div>
  );
};
