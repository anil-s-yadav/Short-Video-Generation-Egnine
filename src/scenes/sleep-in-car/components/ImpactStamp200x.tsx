import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { loadFont as loadMontserrat } from "@remotion/google-fonts/Montserrat";

const { fontFamily: impactFont } = loadMontserrat("normal", {
  weights: ["900"],
  subsets: ["latin"],
  ignoreTooManyRequestsWarning: true,
});

/**
 * Scene 07: Bold metallic-gold & crimson `200×` impact stamp slammed into the upper third
 * right on "200 गुना" as the dark metallic sphere locks onto the red sphere.
 */
export const ImpactStamp200x: React.FC<{ atFrame: number }> = ({ atFrame }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < atFrame) return null;

  const rel = frame - atFrame;
  const slam = spring({ frame: rel, fps, config: { damping: 10, stiffness: 280, mass: 0.55 } });
  const scale = interpolate(slam, [0, 1], [2.15, 1.0]);
  const rotate = interpolate(slam, [0, 1], [-12, -4]);
  const opacity = interpolate(rel, [0, 2], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <div
      style={{
        position: "absolute",
        top: "23%",
        left: 0,
        right: 0,
        display: "flex",
        justifyContent: "center",
        pointerEvents: "none",
        zIndex: 55,
        opacity,
        transform: `rotate(${rotate.toFixed(2)}deg) scale(${scale.toFixed(4)})`,
      }}
    >
      <div
        style={{
          padding: "16px 46px",
          borderRadius: 24,
          background: "linear-gradient(180deg, rgba(42, 8, 10, 0.88) 0%, rgba(18, 4, 6, 0.94) 100%)",
          border: "5px solid #D97706",
          boxShadow:
            "0 24px 52px rgba(0, 0, 0, 0.78), 0 0 46px rgba(220, 38, 38, 0.55), inset 0 2px 10px rgba(255, 215, 100, 0.45)",
        }}
      >
        <svg width="460" height="148" viewBox="0 0 460 148">
          <defs>
            <linearGradient id="metalGoldCrimson" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#FFF6C4" />
              <stop offset="32%" stopColor="#FBBF24" />
              <stop offset="68%" stopColor="#EA580C" />
              <stop offset="100%" stopColor="#B91C1C" />
            </linearGradient>
          </defs>
          <text
            x="230"
            y="114"
            textAnchor="middle"
            fontFamily={impactFont}
            fontWeight="900"
            fontSize="132"
            letterSpacing="-2"
            fill="url(#metalGoldCrimson)"
            stroke="#2B0406"
            strokeWidth="12"
            paintOrder="stroke fill"
          >
            200×
          </text>
        </svg>
      </div>
    </div>
  );
};
