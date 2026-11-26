import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { antonFont, bebasFont } from "./fonts";

export interface PaperStampProps {
  text: string;
  subText?: string;
  delay?: number;
  color?: string;
  fillColor?: string;
  rotate?: number;
  fontSize?: number;
  variant?: "rubber" | "tape" | "cutout";
  style?: React.CSSProperties;
}

/**
 * Bold paper stamp / taped badge that slams onto screen with spring overshoot physics.
 */
export const PaperStamp: React.FC<PaperStampProps> = ({
  text,
  subText,
  delay = 0,
  color = "#E11D48",
  fillColor = "rgba(13, 13, 16, 0.85)",
  rotate = -7,
  fontSize = 68,
  variant = "rubber",
  style,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const relFrame = frame - delay;
  if (relFrame < 0) return null;

  const slam = spring({
    frame: relFrame,
    fps,
    config: { damping: 11, stiffness: 220, mass: 0.7 },
  });

  const scale = interpolate(slam, [0, 1], [2.4, 1], { extrapolateRight: "clamp" });
  const opacity = interpolate(relFrame, [0, 4], [0, 1], { extrapolateRight: "clamp" });

  // Tactile 10fps micro stop-motion wiggle after settling
  const step = Math.floor(frame / Math.max(1, Math.round(fps / 10)));
  const settleWiggle = slam > 0.95 ? Math.sin(step * 4.7) * 0.45 : 0;

  if (variant === "tape") {
    return (
      <div
        style={{
          position: "relative",
          display: "inline-flex",
          flexDirection: "column",
          alignItems: "center",
          padding: "10px 30px",
          backgroundColor: "#EFE6D5",
          border: "3px solid #0D0D10",
          boxShadow: "0 14px 28px rgba(0,0,0,0.8)",
          scale,
          opacity,
          rotate: `${rotate + settleWiggle}deg`,
          ...style,
        }}
      >
        {/* Top masking tape strip */}
        <div
          style={{
            position: "absolute",
            top: -14,
            left: "50%",
            transform: "translateX(-50%) rotate(2deg)",
            width: 84,
            height: 24,
            backgroundColor: "rgba(214, 194, 159, 0.9)",
            borderLeft: "2px dashed rgba(13,13,16,0.25)",
            borderRight: "2px dashed rgba(13,13,16,0.25)",
            boxShadow: "0 3px 6px rgba(0,0,0,0.35)",
          }}
        />
        <span
          style={{
            fontFamily: antonFont,
            fontSize,
            lineHeight: 1.02,
            letterSpacing: "2px",
            color: color === "#FFFFFF" ? "#0D0D10" : color,
            textTransform: "uppercase",
          }}
        >
          {text}
        </span>
        {subText && (
          <span
            style={{
              fontFamily: bebasFont,
              fontSize: Math.round(fontSize * 0.46),
              letterSpacing: "3px",
              color: "#0D0D10",
              marginTop: 2,
            }}
          >
            {subText}
          </span>
        )}
      </div>
    );
  }

  return (
    <div
      style={{
        display: "inline-flex",
        flexDirection: "column",
        alignItems: "center",
        padding: "12px 34px",
        border: `7px solid ${color}`,
        outline: `2.5px dashed ${color}`,
        outlineOffset: "-12px",
        backgroundColor: fillColor,
        boxShadow: `0 18px 36px rgba(0,0,0,0.85), 0 0 28px ${color}44`,
        scale,
        opacity,
        rotate: `${rotate + settleWiggle}deg`,
        ...style,
      }}
    >
      <span
        style={{
          fontFamily: antonFont,
          fontSize,
          lineHeight: 0.98,
          letterSpacing: "4px",
          color,
          textTransform: "uppercase",
          textShadow: `0 3px 10px rgba(0,0,0,0.9), 0 0 18px ${color}66`,
        }}
      >
        {text}
      </span>
      {subText && (
        <span
          style={{
            fontFamily: bebasFont,
            fontSize: Math.round(fontSize * 0.42),
            letterSpacing: "4px",
            color: "#EFE6D5",
            marginTop: 4,
          }}
        >
          {subText}
        </span>
      )}
    </div>
  );
};

/**
 * Helper to compute deterministic 4-frame screen shake offsets after an impact frame.
 */
export function getImpactShake(frame: number, impactFrame: number, intensity = 14) {
  const dt = frame - impactFrame;
  if (dt < 0 || dt > 10) return { x: 0, y: 0, rot: 0 };
  const decay = Math.exp(-dt * 0.35);
  return {
    x: Math.sin(dt * 2.7) * intensity * decay,
    y: Math.cos(dt * 3.9) * intensity * 0.8 * decay,
    rot: Math.sin(dt * 3.1) * 1.1 * decay,
  };
}
