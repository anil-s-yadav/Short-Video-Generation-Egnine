import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { montserratFont } from "../components/paper/fonts";

export type TitleEmotion = "danger" | "reveal" | "solution" | "success";

export const EMOTION_COLORS: Record<TitleEmotion, string> = {
  danger: "#FF3B30",
  reveal: "#FFAE00",
  solution: "#38BDF8",
  success: "#22C55E",
};

export interface TopTitleProps {
  /** Optional Line 1 setup text (omit for ultra-clean single-line punch mode!) */
  setupLine?: string;
  /** Punch keyword / crisp 2-3 word headline */
  punchLine: string;
  /** Semantic accent color preset */
  emotion?: TitleEmotion;
  /** Optional custom hex color override for punchLine */
  punchColorOverride?: string;
  /** Setup line font size in px (Line 2 automatically computes 1.6x; default 48 -> 77) */
  setupFontSize?: number;
  /** Delay frame before animating in (default 0) */
  delayFrames?: number;
  /** Optional custom top percent/px (locked centered at top: 12% by default) */
  top?: string | number;
}

/**
 * Locked Top-Safe Documentary Title (`top: 12%` centered):
 * - Bold condensed uppercase typography (`Anton` / `Impact` / `Bebas Neue`)
 * - Heavy black stroke + layered drop shadow for instant contrast over any backdrop
 * - Line 1 (Setup): Smaller pure white (#FFFFFF)
 * - Line 2 (Punch Keyword): 1.6x larger in emotion accent color
 */
export const TopTitle: React.FC<TopTitleProps> = ({
  setupLine,
  punchLine,
  emotion = "reveal",
  punchColorOverride,
  setupFontSize = 48,
  delayFrames = 0,
  top = "12%",
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const rel = frame - delayFrames;
  if (rel < 0) return null;

  const enter = spring({
    frame: rel,
    fps,
    config: { damping: 14, stiffness: 210, mass: 0.75 },
  });

  const punchSpring = spring({
    frame: Math.max(0, rel - 4),
    fps,
    config: { damping: 12, stiffness: 230, mass: 0.7 },
  });

  const punchFontSize = Math.round(setupFontSize * 1.6);
  const punchColor = punchColorOverride || EMOTION_COLORS[emotion];

  return (
    <div
      style={{
        position: "absolute",
        top,
        left: 52,
        right: 52,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        textAlign: "center",
        zIndex: 60,
        pointerEvents: "none",
      }}
    >
      {/* Optional Line 1: Setup (omit for cleaner single-line punch hooks) */}
      {setupLine ? (
        <div
          style={{
            fontFamily: montserratFont,
            fontWeight: 900,
            fontSize: setupFontSize,
            lineHeight: 1.08,
            letterSpacing: "0.5px",
            textTransform: "uppercase",
            color: "#FFFFFF",
            WebkitTextStroke: "9px #050608",
            paintOrder: "stroke fill",
            textShadow: "0 6px 14px rgba(0, 0, 0, 0.92), 0 2px 4px rgba(0, 0, 0, 0.95)",
            transform: `translateY(${interpolate(enter, [0, 1], [-22, 0])}px)`,
            opacity: interpolate(rel, [0, 6], [0, 1], { extrapolateRight: "clamp" }),
          }}
        >
          {setupLine}
        </div>
      ) : null}

      {/* Line 2: Punch Keyword (1.5x Larger Wide Black, Emotion Color) */}
      <div
        style={{
          marginTop: 4,
          fontFamily: montserratFont,
          fontWeight: 900,
          fontSize: Math.round(setupFontSize * 1.48),
          lineHeight: 1.0,
          letterSpacing: "0.5px",
          textTransform: "uppercase",
          color: punchColor,
          WebkitTextStroke: "13px #050608",
          paintOrder: "stroke fill",
          filter: `drop-shadow(0 8px 18px rgba(0, 0, 0, 0.92)) drop-shadow(0 0 24px ${punchColor}48)`,
          transform: `scale(${interpolate(punchSpring, [0, 1], [1.18, 1])}) translateY(${interpolate(
            punchSpring,
            [0, 1],
            [14, 0]
          )}px)`,
          opacity: interpolate(Math.max(0, rel - 3), [0, 6], [0, 1], {
            extrapolateRight: "clamp",
          }),
        }}
      >
        {punchLine}
      </div>
    </div>
  );
};
