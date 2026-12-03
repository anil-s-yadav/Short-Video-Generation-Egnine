import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { HINDI_DISPLAY_FONT } from "./fonts";

/**
 * Strict YouTube Shorts mobile safe zone:
 * - Vertical HUD stays within 18% (346px) to 68% (1305px)
 * - Right margin >= 156px (~14.4% of 1080px) clears Shorts buttons cleanly
 */
export const SAFE_LEFT = 56;
export const SAFE_RIGHT = 156;

export interface HindiHudBadgeProps {
  text: string;
  enterFrame?: number;
  exitFrame?: number;
  /** Full visibility on Frame 0 for Stay-to-Watch hook */
  instantFrame0?: boolean;
  top?: string | number;
  variant?: "pill" | "punch";
  color?: string;
  bgColor?: string;
  borderColor?: string;
  glowColor?: string;
  fontSize?: number;
  pulseSpeed?: number;
  subTag?: string;
  subTagEnterFrame?: number;
  subTagColor?: string;
  subTagFontSize?: number;
}

/**
 * Bold Devanagari-safe kinetic HUD callout with unclipped matras and
 * legible mobile scaling inside the Shorts safe zone.
 */
export const HindiHudBadge: React.FC<HindiHudBadgeProps> = ({
  text,
  enterFrame = 0,
  exitFrame,
  instantFrame0 = false,
  top = "20.5%",
  variant = "pill",
  color = "#FFFFFF",
  bgColor = "rgba(220, 38, 38, 0.95)",
  borderColor = "rgba(254, 202, 202, 0.94)",
  glowColor = "rgba(220, 38, 38, 0.72)",
  fontSize = 58,
  pulseSpeed = 0,
  subTag,
  subTagEnterFrame = enterFrame,
  subTagColor = "#FACC15",
  subTagFontSize,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  if (frame < enterFrame) return null;
  if (exitFrame !== undefined && frame >= exitFrame + 6) return null;

  const localF = frame - enterFrame;
  const pop = instantFrame0
    ? spring({ frame: frame + 6, fps, config: { damping: 14, stiffness: 280, mass: 0.65 } })
    : spring({ frame: localF, fps, config: { damping: 13, stiffness: 270, mass: 0.65 } });

  const inOpacity = instantFrame0
    ? 1
    : interpolate(localF, [0, 3], [0, 1], { extrapolateRight: "clamp" });

  const outOpacity =
    exitFrame !== undefined
      ? interpolate(frame, [exitFrame, exitFrame + 5], [1, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : 1;

  const pulseScale = pulseSpeed > 0 ? 1 + Math.sin(frame * pulseSpeed) * 0.038 : 1;
  const scale =
    (instantFrame0
      ? interpolate(pop, [0, 1], [0.95, 1])
      : interpolate(pop, [0, 1], [0.78, 1])) * pulseScale;

  const showSub = Boolean(subTag) && frame >= subTagEnterFrame;
  const subPop = showSub
    ? spring({
        frame: Math.max(0, frame - subTagEnterFrame),
        fps,
        config: { damping: 13, stiffness: 260, mass: 0.65 },
      })
    : 0;

  const resolvedSubSize = subTagFontSize ?? Math.max(40, Math.round(fontSize * 0.74));

  return (
    <div
      style={{
        position: "absolute",
        top,
        left: SAFE_LEFT,
        right: SAFE_RIGHT,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 14,
        zIndex: 65,
        pointerEvents: "none",
        opacity: inOpacity * outOpacity,
        transform: `scale(${scale})`,
      }}
    >
      {variant === "pill" ? (
        <div
          style={{
            backgroundColor: bgColor,
            border: `3.5px solid ${borderColor}`,
            borderRadius: 20,
            padding: "13px 32px",
            boxShadow: `0 12px 36px ${glowColor}, 0 8px 20px rgba(0,0,0,0.72)`,
            maxWidth: "100%",
          }}
        >
          <span
            style={{
              display: "inline-block",
              fontFamily: HINDI_DISPLAY_FONT,
              fontWeight: 900,
              fontSize,
              lineHeight: 1.28,
              padding: "2px 4px",
              color,
              textAlign: "center",
              WebkitTextStroke: "2px rgba(4, 6, 12, 0.35)",
              paintOrder: "stroke fill",
              textShadow: "0 4px 12px rgba(0,0,0,0.75)",
              whiteSpace: "nowrap",
            }}
          >
            {text}
          </span>
        </div>
      ) : (
        <span
          style={{
            display: "inline-block",
            fontFamily: HINDI_DISPLAY_FONT,
            fontWeight: 900,
            fontSize,
            lineHeight: 1.3,
            padding: "6px 12px",
            color,
            textAlign: "center",
            WebkitTextStroke: "11px #04060B",
            paintOrder: "stroke fill",
            textShadow: `0 8px 26px rgba(0,0,0,0.92), 0 0 22px ${glowColor}`,
            whiteSpace: "nowrap",
          }}
        >
          {text}
        </span>
      )}

      {showSub && subTag && (
        <div
          style={{
            backgroundColor: "rgba(6, 12, 24, 0.92)",
            border: `3px solid ${subTagColor}`,
            borderRadius: 999,
            padding: "9px 28px",
            boxShadow: "0 10px 26px rgba(0,0,0,0.72)",
            transform: `scale(${interpolate(subPop, [0, 1], [0.8, 1])})`,
            opacity: interpolate(frame - subTagEnterFrame, [0, 4], [0, 1], {
              extrapolateRight: "clamp",
            }),
          }}
        >
          <span
            style={{
              display: "inline-block",
              fontFamily: HINDI_DISPLAY_FONT,
              fontWeight: 900,
              fontSize: resolvedSubSize,
              lineHeight: 1.28,
              color: subTagColor,
              whiteSpace: "nowrap",
            }}
          >
            {subTag}
          </span>
        </div>
      )}
    </div>
  );
};
