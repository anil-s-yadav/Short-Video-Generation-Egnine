import React from "react";
import {
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { antonFont, montserratFont } from "../paper/fonts";

export type KineticHeadlineAccent = "orange" | "cyan" | "red" | "green";

export interface KineticHeadlineProps {
  /** Small crisp white uppercase setup line */
  topText: string;
  /** Large bold gradient punchline (2-4 words max) */
  bottomText: string;
  accent?: KineticHeadlineAccent;
  startFrame?: number;
  /** Optional frame when headline exits softly */
  endFrame?: number;
  /** Overrides default safe top-left anchor (`top: 110px`) */
  topPx?: number;
  /** Overrides default safe left anchor (`left: 64px`) */
  leftPx?: number;
  zIndex?: number;
}

const ACCENT_GRADIENTS: Record<KineticHeadlineAccent, string> = {
  orange: "linear-gradient(180deg, #FFE07D 0%, #FF8A1F 56%, #E84A0A 100%)",
  cyan: "linear-gradient(180deg, #D9FBFF 0%, #3EDBFF 52%, #008FD6 100%)",
  red: "linear-gradient(180deg, #FFD0C9 0%, #FF4D42 52%, #C81018 100%)",
  green: "linear-gradient(180deg, #DCFFE8 0%, #37E58B 55%, #069A50 100%)",
};

/**
 * KineticHeadline — Mayank-style 2-tier condensed bold uppercase chapter stamp
 * locked to the top-left mobile safe zone (`top: 110px, left: 64px`).
 */
export const KineticHeadline: React.FC<KineticHeadlineProps> = ({
  topText,
  bottomText,
  accent = "orange",
  startFrame = 0,
  endFrame,
  topPx = 110,
  leftPx = 64,
  zIndex = 80,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  if (frame < startFrame) return null;
  if (endFrame !== undefined && frame > endFrame) return null;

  const rel = frame - startFrame;
  const topSpring = spring({
    frame: rel,
    fps,
    config: { damping: 16, stiffness: 190, mass: 0.55 },
  });
  const bottomSpring = spring({
    frame: Math.max(0, rel - 3),
    fps,
    config: { damping: 14, stiffness: 170, mass: 0.65 },
  });

  const exitOpacity =
    endFrame !== undefined
      ? interpolate(frame, [Math.max(startFrame, endFrame - 8), endFrame], [1, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : 1;

  return (
    <div
      style={{
        position: "absolute",
        top: topPx,
        left: leftPx,
        maxWidth: 820,
        display: "flex",
        flexDirection: "column",
        alignItems: "flex-start",
        pointerEvents: "none",
        opacity: exitOpacity,
        zIndex,
      }}
    >
      <span
        style={{
          fontFamily: `${montserratFont}, sans-serif`,
          fontWeight: 900,
          fontSize: 32,
          lineHeight: 1.05,
          letterSpacing: "0.14em",
          textTransform: "uppercase",
          color: "#FFFFFF",
          textShadow: "0 4px 14px rgba(0, 0, 0, 0.72), 0 1px 2px rgba(0, 0, 0, 0.9)",
          transform: `translateX(${interpolate(topSpring, [0, 1], [-36, 0]).toFixed(2)}px)`,
          opacity: interpolate(rel, [0, 4], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }),
        }}
      >
        {topText}
      </span>
      <span
        style={{
          fontFamily: `${antonFont}, Impact, sans-serif`,
          fontWeight: 400,
          fontSize: 92,
          lineHeight: 0.98,
          letterSpacing: "0.02em",
          textTransform: "uppercase",
          backgroundImage: ACCENT_GRADIENTS[accent],
          WebkitBackgroundClip: "text",
          backgroundClip: "text",
          WebkitTextFillColor: "transparent",
          filter:
            "drop-shadow(0 6px 14px rgba(0, 0, 0, 0.78)) drop-shadow(0 2px 3px rgba(0, 0, 0, 0.9))",
          transform: `translateX(${interpolate(bottomSpring, [0, 1], [-48, 0]).toFixed(2)}px) scale(${interpolate(bottomSpring, [0, 1], [0.94, 1]).toFixed(4)})`,
          transformOrigin: "left center",
          opacity: interpolate(rel - 2, [0, 4], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }),
          marginTop: 4,
        }}
      >
        {bottomText}
      </span>
    </div>
  );
};
