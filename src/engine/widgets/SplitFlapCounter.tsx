import React from "react";
import { Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { antonFont, bebasFont } from "../../components/paper/fonts";
import { WidgetSfx } from "../audio/sfxMap";

export interface SplitFlapCounterProps {
  /** Starting numeric value (default 0) */
  fromValue?: number;
  /** Target ending numeric value */
  toValue: number;
  /** Optional prefix (e.g. "$" or "₹") */
  prefix?: string;
  /** Optional suffix (e.g. "M", "%", " HRS") */
  suffix?: string;
  /** Fixed minimum digit count with zero padding */
  padDigits?: number;
  /** Frame when counting begins (default 0) */
  startFrame?: number;
  /** Total frames for count transition (default 70) */
  durationFrames?: number;
  /** Optional caption label below the housing */
  label?: string;
  accentColor?: string;
  size?: "md" | "lg";
  enableSfx?: boolean;
  sfxVolume?: number;
  style?: React.CSSProperties;
}

/**
 * Mechanical 3D Split-Flap Counter:
 * Animates numeric roll-ups with hinged split-seam digit tiles and periodic flip-click.mp3 foley.
 */
export const SplitFlapCounter: React.FC<SplitFlapCounterProps> = ({
  fromValue = 0,
  toValue,
  prefix = "",
  suffix = "",
  padDigits,
  startFrame = 0,
  durationFrames = 70,
  label,
  accentColor = "#FFAE00",
  size = "lg",
  enableSfx = true,
  sfxVolume,
  style,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const rel = frame - startFrame;
  const enter = spring({
    frame: Math.max(0, rel),
    fps,
    config: { damping: 14, stiffness: 180 },
  });

  const progress = interpolate(rel, [0, Math.max(1, durationFrames)], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  const currentVal = Math.round(fromValue + (toValue - fromValue) * progress);
  const rawNumStr = padDigits
    ? Math.abs(currentVal).toString().padStart(padDigits, "0")
    : Math.abs(currentVal).toString();
  const displayStr = `${currentVal < 0 ? "-" : ""}${prefix}${rawNumStr}${suffix}`;
  const chars = displayStr.split("");

  // Subtle periodic flap tilt pulse while counting
  const isCounting = rel >= 0 && rel < durationFrames;
  const flapAngle = isCounting ? ((frame % 6) / 6) * -32 : 0;

  // Schedule crisp mechanical flip clicks (spaced every ~9 frames during count)
  const clickOffsets: number[] = [];
  if (enableSfx) {
    const step = Math.max(7, Math.round(fps * 0.14));
    for (let f = 0; f < durationFrames; f += step) {
      clickOffsets.push(startFrame + f);
    }
    clickOffsets.push(startFrame + durationFrames);
  }

  const cardW = size === "lg" ? 68 : 50;
  const cardH = size === "lg" ? 108 : 80;
  const fontSize = size === "lg" ? 76 : 54;

  return (
    <>
      {clickOffsets.map((f, idx) => (
        <WidgetSfx
          key={idx}
          sfx="flipClick"
          from={f}
          durationInFrames={Math.max(8, Math.round(fps * 0.2))}
          enabled={enableSfx}
          volume={sfxVolume}
        />
      ))}

      <div
        style={{
          display: "inline-flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 10,
          transform: `scale(${interpolate(enter, [0, 1], [0.88, 1])})`,
          opacity: interpolate(Math.max(0, rel), [0, 5], [0, 1], {
            extrapolateRight: "clamp",
          }),
          ...style,
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 8,
            padding: size === "lg" ? "16px 22px" : "12px 16px",
            background: "linear-gradient(180deg, #1E2430 0%, #0D1017 100%)",
            borderRadius: 18,
            border: "2px solid rgba(255, 255, 255, 0.14)",
            boxShadow:
              "0 22px 45px rgba(0, 0, 0, 0.72), inset 0 2px 3px rgba(255, 255, 255, 0.16)",
            perspective: "700px",
          }}
        >
          {chars.map((char, idx) => {
            const isDigit = /[0-9]/.test(char);
            const isSymbol = char === "$" || char === "₹" || char === "-" || char === "+";

            if (!isDigit && !isSymbol && char.trim() === "") {
              return <div key={idx} style={{ width: 14 }} />;
            }

            return (
              <div
                key={idx}
                style={{
                  position: "relative",
                  width: isDigit ? cardW : Math.round(cardW * 0.78),
                  height: cardH,
                  background: "linear-gradient(180deg, #232936 0%, #171B24 50%, #1B202A 100%)",
                  borderRadius: 10,
                  border: "1px solid rgba(255,255,255,0.1)",
                  boxShadow: "0 6px 12px rgba(0,0,0,0.55)",
                  overflow: "hidden",
                }}
              >
                {/* Base Character */}
                <div
                  style={{
                    position: "absolute",
                    inset: 0,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontFamily: `${antonFont}, ${bebasFont}, Impact, sans-serif`,
                    fontSize,
                    lineHeight: 1,
                    color: isDigit ? "#FFFFFF" : accentColor,
                  }}
                >
                  {char}
                </div>

                {/* Hinged top-half mechanical flap during roll */}
                {isDigit && isCounting && idx >= chars.length - 3 && (
                  <div
                    style={{
                      position: "absolute",
                      top: 0,
                      left: 0,
                      right: 0,
                      height: "50%",
                      backgroundColor: "rgba(255,255,255,0.06)",
                      transformOrigin: "bottom center",
                      transform: `rotateX(${flapAngle}deg)`,
                      pointerEvents: "none",
                    }}
                  />
                )}

                {/* Center Split Hinge Line + Side Pins */}
                <div
                  style={{
                    position: "absolute",
                    top: "50%",
                    left: 0,
                    right: 0,
                    height: 3,
                    transform: "translateY(-50%)",
                    backgroundColor: "rgba(0, 0, 0, 0.85)",
                    boxShadow: "0 1px 0 rgba(255,255,255,0.12)",
                  }}
                />
                <div
                  style={{
                    position: "absolute",
                    top: "50%",
                    left: 3,
                    width: 4,
                    height: 8,
                    borderRadius: 2,
                    transform: "translateY(-50%)",
                    backgroundColor: "#475569",
                  }}
                />
                <div
                  style={{
                    position: "absolute",
                    top: "50%",
                    right: 3,
                    width: 4,
                    height: 8,
                    borderRadius: 2,
                    transform: "translateY(-50%)",
                    backgroundColor: "#475569",
                  }}
                />
              </div>
            );
          })}
        </div>

        {label && (
          <div
            style={{
              padding: "4px 16px",
              borderRadius: 999,
              backgroundColor: "rgba(15, 23, 42, 0.78)",
              border: `1px solid ${accentColor}55`,
            }}
          >
            <span
              style={{
                fontFamily: bebasFont,
                fontSize: 24,
                letterSpacing: "3px",
                color: accentColor,
                textTransform: "uppercase",
              }}
            >
              {label}
            </span>
          </div>
        )}
      </div>
    </>
  );
};
