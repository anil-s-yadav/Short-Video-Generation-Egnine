import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { HINDI_FONT_FAMILY } from "./fonts";

/**
 * Strict YouTube Shorts mobile safe zone:
 * - Vertical HUD stays within 18% (346px) to 68% (1305px)
 * - Right margin >= 156px (~14.4% of 1080px) clears Likes/Comments/Share cleanly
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
  subTagBgColor?: string;
  subTagFontSize?: number;
}

/**
 * Bold Devanagari-safe kinetic HUD callout with unclipped matras and
 * large phone-first typography inside the Shorts mobile safe zone.
 */
export const HindiHudBadge: React.FC<HindiHudBadgeProps> = ({
  text,
  enterFrame = 0,
  exitFrame,
  instantFrame0 = false,
  top = "19.5%",
  variant = "pill",
  color = "#FFFFFF",
  bgColor = "rgba(220, 38, 38, 0.95)",
  borderColor = "rgba(254, 202, 202, 0.94)",
  glowColor = "rgba(220, 38, 38, 0.72)",
  fontSize = 62,
  pulseSpeed = 0,
  subTag,
  subTagEnterFrame = enterFrame,
  subTagColor = "#FACC15",
  subTagBgColor = "rgba(8, 12, 24, 0.94)",
  subTagFontSize,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  if (frame < enterFrame) return null;
  if (exitFrame !== undefined && frame >= exitFrame + 10) return null;

  const localF = frame - enterFrame;
  const pop = instantFrame0
    ? spring({ frame: frame + 12, fps, config: { damping: 14, stiffness: 280, mass: 0.65 } })
    : spring({ frame: localF, fps, config: { damping: 13, stiffness: 270, mass: 0.65 } });

  const inOpacity = instantFrame0
    ? 1
    : interpolate(localF, [0, 5], [0, 1], { extrapolateRight: "clamp" });

  const outOpacity =
    exitFrame !== undefined
      ? interpolate(frame, [exitFrame, exitFrame + 9], [1, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : 1;

  const pulseScale = pulseSpeed > 0 ? 1 + Math.sin(frame * pulseSpeed) * 0.036 : 1;
  const scale =
    (instantFrame0
      ? interpolate(pop, [0, 1], [0.96, 1])
      : interpolate(pop, [0, 1], [0.8, 1])) * pulseScale;

  const showSub = Boolean(subTag) && frame >= subTagEnterFrame;
  const subPop = showSub
    ? spring({
        frame: Math.max(0, frame - subTagEnterFrame),
        fps,
        config: { damping: 13, stiffness: 260, mass: 0.65 },
      })
    : 0;

  const resolvedSubSize = subTagFontSize ?? Math.max(44, Math.round(fontSize * 0.76));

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
            border: `4px solid ${borderColor}`,
            borderRadius: 22,
            padding: "14px 36px",
            boxShadow: `0 12px 38px ${glowColor}, 0 10px 26px rgba(0,0,0,0.82)`,
            maxWidth: "100%",
          }}
        >
          <span
            style={{
              display: "inline-block",
              fontFamily: HINDI_FONT_FAMILY,
              fontWeight: 900,
              fontSize,
              lineHeight: 1.28,
              padding: "2px 6px",
              color,
              textAlign: "center",
              WebkitTextStroke: "2.5px rgba(4, 6, 12, 0.42)",
              paintOrder: "stroke fill",
              textShadow: "0 4px 12px rgba(0,0,0,0.82)",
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
            fontFamily: HINDI_FONT_FAMILY,
            fontWeight: 900,
            fontSize,
            lineHeight: 1.3,
            padding: "6px 14px",
            color,
            textAlign: "center",
            WebkitTextStroke: "12px #04060B",
            paintOrder: "stroke fill",
            textShadow: `0 10px 28px rgba(0,0,0,0.94), 0 0 24px ${glowColor}`,
            whiteSpace: "nowrap",
          }}
        >
          {text}
        </span>
      )}

      {showSub && subTag && (
        <div
          style={{
            backgroundColor: subTagBgColor,
            border: `3.5px solid ${subTagColor}`,
            borderRadius: 999,
            padding: "10px 30px",
            boxShadow: "0 10px 28px rgba(0,0,0,0.82)",
            transform: `scale(${interpolate(subPop, [0, 1], [0.82, 1])})`,
            opacity: interpolate(frame - subTagEnterFrame, [0, 6], [0, 1], {
              extrapolateRight: "clamp",
            }),
          }}
        >
          <span
            style={{
              display: "inline-block",
              fontFamily: HINDI_FONT_FAMILY,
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
