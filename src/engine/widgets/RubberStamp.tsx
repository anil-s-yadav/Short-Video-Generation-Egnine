import React from "react";
import { Easing, interpolate, useCurrentFrame } from "remotion";
import { montserratFont } from "../../components/paper/fonts";
import { WidgetSfx } from "../audio/sfxMap";
import { getImpactShakeAt } from "../CameraRig";

export interface RubberStampProps {
  text: string;
  subText?: string;
  /** Frame when the stamp slam starts (impact occurs 6 frames later) */
  delayFrames?: number;
  color?: string;
  fillColor?: string;
  rotate?: number;
  fontSize?: number;
  enableSfx?: boolean;
  sfxVolume?: number;
  style?: React.CSSProperties;
}

/**
 * Physical Rubber Stamp Slam:
 * - Scales 2.2 -> 1.0 cleanly over exactly 6 frames
 * - Fires a 3px decaying impact shake right at impact frame
 * - Automatically triggers `stamp-thud.mp3` physical foley
 */
export const RubberStamp: React.FC<RubberStampProps> = ({
  text,
  subText,
  delayFrames = 0,
  color = "#FF3B30",
  fillColor = "rgba(10, 12, 18, 0.88)",
  rotate = -8,
  fontSize = 68,
  enableSfx = true,
  sfxVolume,
  style,
}) => {
  const frame = useCurrentFrame();

  const rel = frame - delayFrames;
  if (rel < 0) return null;

  const slamDuration = 6;
  const scale = interpolate(rel, [0, slamDuration], [2.2, 1.0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  const opacity = interpolate(rel, [0, 3], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // 3px impact shake right when stamp lands (at rel === 6)
  const shake = getImpactShakeAt(rel, slamDuration, 10, 3);

  return (
    <>
      <WidgetSfx
        sfx="stampThud"
        from={delayFrames + slamDuration - 1}
        enabled={enableSfx}
        volume={sfxVolume}
      />
      <div
        style={{
          display: "inline-flex",
          flexDirection: "column",
          alignItems: "center",
          padding: "14px 36px",
          backgroundColor: fillColor,
          border: `6px solid ${color}`,
          outline: `2.5px dashed ${color}`,
          outlineOffset: -11,
          borderRadius: 10,
          transform: `translate3d(${shake.x}px, ${shake.y}px, 0) rotate(${rotate}deg) scale(${scale})`,
          opacity,
          boxShadow: `0 18px 36px rgba(0, 0, 0, 0.7), 0 0 24px ${color}44`,
          backdropFilter: "blur(6px)",
          ...style,
        }}
      >
        <span
          style={{
            fontFamily: montserratFont,
            fontWeight: 900,
            fontSize,
            lineHeight: 1.02,
            letterSpacing: "1px",
            color,
            textTransform: "uppercase",
            whiteSpace: "nowrap",
          }}
        >
          {text}
        </span>

        {subText && (
          <span
            style={{
              marginTop: 6,
              fontFamily: montserratFont,
              fontWeight: 800,
              fontSize: Math.round(fontSize * 0.42),
              letterSpacing: "1.5px",
              color: "#FFFFFF",
              textTransform: "uppercase",
            }}
          >
            {subText}
          </span>
        )}
      </div>
    </>
  );
};
