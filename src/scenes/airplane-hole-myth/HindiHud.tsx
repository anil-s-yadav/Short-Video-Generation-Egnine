import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { HINDI_DISPLAY_FONT } from "./fonts";

/**
 * Mobile YouTube Shorts safe-zone layout wrapper:
 * - Vertical HUD targets should stay between top 18% (346px) and 68% (1305px)
 * - Right margin >= 156px (~14.4% width) clears YouTube engagement icons cleanly
 */
export const SAFE_LEFT = 56;
export const SAFE_RIGHT = 156;

export interface HindiHudBadgeProps {
  text: string;
  enterFrame?: number;
  exitFrame?: number;
  /** Render at full 1.0 opacity immediately on Frame 0 (mandatory for Stay-to-Watch hook) */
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
}

/**
 * Bold Devanagari-safe kinetic HUD callout keeping all matras unclipped inside
 * the strict mobile Shorts safe zone (>= 14% right edge margin, 18%-68% Y).
 */
export const HindiHudBadge: React.FC<HindiHudBadgeProps> = ({
  text,
  enterFrame = 0,
  exitFrame,
  instantFrame0 = false,
  top = "21%",
  variant = "pill",
  color = "#FFFFFF",
  bgColor = "rgba(220, 38, 38, 0.94)",
  borderColor = "rgba(254, 202, 202, 0.92)",
  glowColor = "rgba(220, 38, 38, 0.65)",
  fontSize = 54,
  pulseSpeed = 0,
  subTag,
  subTagEnterFrame = enterFrame,
  subTagColor = "#FACC15",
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

  const pulseScale = pulseSpeed > 0 ? 1 + Math.sin(frame * pulseSpeed) * 0.035 : 1;
  const scale = (instantFrame0 ? interpolate(pop, [0, 1], [0.95, 1]) : interpolate(pop, [0, 1], [0.78, 1])) * pulseScale;

  const showSub = Boolean(subTag) && frame >= subTagEnterFrame;
  const subPop = showSub
    ? spring({
        frame: Math.max(0, frame - subTagEnterFrame),
        fps,
        config: { damping: 13, stiffness: 260, mass: 0.65 },
      })
    : 0;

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
        gap: 12,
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
            borderRadius: 18,
            padding: "12px 30px",
            boxShadow: `0 12px 36px ${glowColor}, 0 6px 18px rgba(0,0,0,0.68)`,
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
            WebkitTextStroke: "10px #04060B",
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
            backgroundColor: "rgba(6, 12, 24, 0.9)",
            border: `2.5px solid ${subTagColor}`,
            borderRadius: 999,
            padding: "6px 24px",
            boxShadow: "0 8px 22px rgba(0,0,0,0.65)",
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
              fontWeight: 800,
              fontSize: Math.round(fontSize * 0.62),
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

export interface TargetRingProps {
  /** Pixel coordinates within 1080x1920 stage */
  cx: number;
  cy: number;
  radius?: number;
  color?: string;
  enterFrame?: number;
  exitFrame?: number;
}

/**
 * Crisp pulsing target reticle anchored directly onto physical pinhole pixels.
 */
export const TargetRing: React.FC<TargetRingProps> = ({
  cx,
  cy,
  radius = 44,
  color = "#22D3EE",
  enterFrame = 0,
  exitFrame,
}) => {
  const frame = useCurrentFrame();
  if (frame < enterFrame) return null;
  if (exitFrame !== undefined && frame >= exitFrame + 6) return null;

  const pulse = 1 + Math.sin(frame * 0.32) * 0.14;
  const rot = frame * 3;
  const opacity =
    exitFrame !== undefined
      ? interpolate(frame, [exitFrame, exitFrame + 5], [1, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : 1;

  return (
    <div
      style={{
        position: "absolute",
        left: cx,
        top: cy,
        width: radius * 2,
        height: radius * 2,
        transform: `translate(-50%, -50%) scale(${pulse})`,
        opacity,
        pointerEvents: "none",
        zIndex: 55,
      }}
    >
      <div
        style={{
          width: "100%",
          height: "100%",
          borderRadius: "50%",
          border: `4px solid ${color}`,
          boxShadow: `0 0 24px ${color}, inset 0 0 14px ${color}66`,
        }}
      />
      <div
        style={{
          position: "absolute",
          inset: -12,
          borderRadius: "50%",
          border: `2.5px dashed ${color}BB`,
          transform: `rotate(${rot}deg)`,
        }}
      />
    </div>
  );
};
