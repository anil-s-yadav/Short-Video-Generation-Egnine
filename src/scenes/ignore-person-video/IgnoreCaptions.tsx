import React from "react";
import { Easing, interpolate, useCurrentFrame } from "remotion";
import { HINDI_CAPTION_FONT } from "./fonts";
import type { IgnoreCaptionChunk } from "./timeline";

export interface IgnoreCaptionsProps {
  captions: IgnoreCaptionChunk[];
}

/**
 * Kinetic Devanagari Shorts Captions for IgnorePersonShort:
 * - Centered at Y = 66% (65%-68% safe zone) with >=140px left/right clearance
 * - 2-3 words max per cue, 92% -> 100% 3-frame pop animation on arrival (instant at Frame 0)
 * - Highlighted trigger words in #FF2A2A (Clips 01-05, 08) & #FFD700 (Clips 06-07, 09)
 * - Crisp thick black paint-order stroke + drop shadow, generous vertical padding for matras
 */
export const IgnoreCaptions: React.FC<IgnoreCaptionsProps> = ({ captions }) => {
  const frame = useCurrentFrame();

  const active = [...captions]
    .reverse()
    .find((c) => frame >= c.startFrame && frame <= c.endFrame);
  if (!active) return null;

  const rel = frame - active.startFrame;
  const instant = frame === 0;
  // Exact 92% -> 100% 3-frame snap pop
  const popScale = instant
    ? 1
    : interpolate(rel, [0, 3], [0.92, 1.0], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
        easing: Easing.out(Easing.cubic),
      });

  return (
    <div
      style={{
        position: "absolute",
        top: "66%",
        left: 140,
        right: 140,
        transform: `translateY(-50%) scale(${popScale.toFixed(4)})`,
        display: "flex",
        flexWrap: "wrap",
        justifyContent: "center",
        alignItems: "center",
        gap: "6px 18px",
        paddingTop: 18,
        paddingBottom: 18,
        paddingLeft: 8,
        paddingRight: 8,
        overflow: "visible",
        pointerEvents: "none",
        zIndex: 80,
      }}
    >
      {active.words.map((w, idx) => {
        const isCurrent = frame >= w.startFrame && frame <= w.endFrame;
        const wordScale = isCurrent ? 1.08 : 1.0;

        const color = w.highlightColor
          ? w.highlightColor
          : isCurrent
          ? "#FFFFFF"
          : "rgba(255, 255, 255, 0.92)";

        const shadow = w.highlightColor
          ? `0 6px 18px rgba(0, 0, 0, 0.95), 0 0 22px ${w.highlightColor}66`
          : "0 6px 18px rgba(0, 0, 0, 0.95)";

        return (
          <span
            key={`${active.id}-${idx}`}
            style={{
              display: "inline-block",
              fontFamily: HINDI_CAPTION_FONT,
              fontWeight: 900,
              fontSize: 64,
              lineHeight: 1.35,
              color,
              transform: `scale(${wordScale})`,
              WebkitTextStroke: "8px #05070B",
              paintOrder: "stroke fill",
              textShadow: shadow,
              letterSpacing: "0.01em",
              paddingTop: 4,
              paddingBottom: 4,
            }}
          >
            {w.word}
          </span>
        );
      })}
    </div>
  );
};
