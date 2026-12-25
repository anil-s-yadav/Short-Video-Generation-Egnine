import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { GlossyBadge } from "./GlossyBadge";

interface IconPillProps {
  kind: "scent" | "color";
  /** Relative frame inside Scene 06 Sequence */
  atFrame: number;
}

/**
 * Minimalist frosted dark-glass circular pill with zero text (Scene 06).
 * Holds a clean white vector icon stamped with a glossy 3D Red ❌.
 */
export const IconPill: React.FC<IconPillProps> = ({ kind, atFrame }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < atFrame) return null;

  const rel = frame - atFrame;
  const pop = spring({ frame: rel, fps, config: { damping: 12, stiffness: 260, mass: 0.55 } });
  const scale = interpolate(pop, [0, 1], [0.25, 1.0]);
  const opacity = interpolate(rel, [0, 3], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <div
      style={{
        position: "relative",
        width: 176,
        height: 176,
        borderRadius: 999,
        backgroundColor: "rgba(18, 16, 14, 0.72)",
        backdropFilter: "blur(14px)",
        border: "3px solid rgba(255, 255, 255, 0.28)",
        boxShadow: "0 20px 44px rgba(0, 0, 0, 0.58), inset 0 2px 12px rgba(255, 255, 255, 0.16)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        transform: `scale(${scale.toFixed(4)})`,
        opacity,
        pointerEvents: "none",
      }}
    >
      {kind === "scent" ? (
        <svg viewBox="0 0 120 120" width="108" height="108" fill="none">
          {/* Clean minimalist wavy scent lines + subtle nose curve */}
          <path
            d="M 40 24 C 30 38, 50 48, 40 62 C 32 72, 42 82, 40 90"
            stroke="#FFFFFF"
            strokeWidth="7"
            strokeLinecap="round"
            opacity="0.92"
          />
          <path
            d="M 62 18 C 52 34, 72 46, 62 62 C 54 74, 64 84, 62 94"
            stroke="#FFFFFF"
            strokeWidth="7"
            strokeLinecap="round"
          />
          <path
            d="M 84 26 C 74 40, 94 50, 84 64 C 76 74, 86 84, 84 90"
            stroke="#FFFFFF"
            strokeWidth="7"
            strokeLinecap="round"
            opacity="0.92"
          />
        </svg>
      ) : (
        <svg viewBox="0 0 120 120" width="108" height="108" fill="none">
          {/* Clean minimalist color droplet */}
          <defs>
            <linearGradient id="dropWhite" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="100%" stopColor="#E5E7EB" />
            </linearGradient>
          </defs>
          <path
            d="M 60 16 C 60 16, 26 56, 26 76 C 26 95, 41 108, 60 108 C 79 108, 94 95, 94 76 C 94 56, 60 16, 60 16 Z"
            fill="url(#dropWhite)"
            stroke="rgba(255,255,255,0.4)"
            strokeWidth="3"
          />
          <path
            d="M 44 74 C 44 85, 51 92, 59 93"
            stroke="rgba(30, 30, 34, 0.25)"
            strokeWidth="6"
            strokeLinecap="round"
          />
        </svg>
      )}

      {/* Glossy 3D Red ❌ stamped over bottom-right corner */}
      <div style={{ position: "absolute", right: -16, bottom: -16 }}>
        <GlossyBadge variant="cross" atFrame={atFrame + 4} size={86} damping={12} stiffness={280} />
      </div>
    </div>
  );
};
