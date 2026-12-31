import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { antonFont, montserratFont } from "../paper/fonts";

export interface MechanicalFlipCounterProps {
  /** Direct sequence of strings to flip through (e.g. ["1901", "1903", "1906"]) */
  values?: string[];
  /** Static label override when using numeric range mode */
  fromValue?: number;
  toValue?: number;
  stepCount?: number;
  prefix?: string;
  suffix?: string;
  /** Frames between ticks */
  tickEveryFrames?: number;
  /** Frame when ticking begins */
  startFrame?: number;
  /** Optional caption plate underneath */
  label?: string;
  /** Metallic brass frame accent */
  accentColor?: string;
  size?: "sm" | "md" | "lg";
  x?: number;
  y?: number;
  zIndex?: number;
}

const SIZE_MAP = {
  sm: { font: 64, padX: 28, height: 112, labelFont: 22 },
  md: { font: 94, padX: 38, height: 148, labelFont: 26 },
  lg: { font: 128, padX: 48, height: 192, labelFont: 30 },
};

/**
 * MechanicalFlipCounter — Authentic dark vintage brass split-flap display
 * (`15 YEARS`, `+30%`, `200×`, `30 ms`, `1906`) with deterministic 3D top/bottom flap flips.
 */
export const MechanicalFlipCounter: React.FC<MechanicalFlipCounterProps> = ({
  values,
  fromValue = 0,
  toValue = 100,
  stepCount = 6,
  prefix = "",
  suffix = "",
  tickEveryFrames = 6,
  startFrame = 0,
  label,
  accentColor = "#C99A45",
  size = "md",
  x = 540,
  y = 900,
  zIndex = 42,
}) => {
  const frame = useCurrentFrame();
  const dims = SIZE_MAP[size];

  const seq = React.useMemo(() => {
    if (values && values.length > 0) return values;
    const total = Math.max(2, stepCount);
    return Array.from({ length: total }).map((_, idx) => {
      const v = Math.round(
        fromValue + ((toValue - fromValue) * idx) / (total - 1)
      );
      return `${prefix}${v}${suffix}`;
    });
  }, [values, fromValue, toValue, stepCount, prefix, suffix]);

  const elapsed = Math.max(0, frame - startFrame);
  const stepDur = Math.max(2, tickEveryFrames);
  const maxStep = seq.length - 1;
  const rawIdx = Math.min(maxStep, Math.floor(elapsed / stepDur));
  const localFrame = rawIdx < maxStep ? elapsed % stepDur : stepDur;
  const flipProgress = Math.min(1, localFrame / Math.min(stepDur, 6));

  const currentText = seq[rawIdx];
  const prevText = rawIdx > 0 ? seq[rawIdx - 1] : currentText;

  // Split-flap angles: top falls 0 -> -90deg during 0..0.5, bottom rises 90 -> 0deg during 0.5..1
  const topFlipDeg =
    rawIdx > 0 && flipProgress < 0.5
      ? interpolate(flipProgress, [0, 0.5], [0, -90])
      : 0;
  const bottomFlipDeg =
    rawIdx > 0 && flipProgress >= 0.5
      ? interpolate(flipProgress, [0.5, 1], [90, 0])
      : 0;

  const isFlippingFirstHalf = rawIdx > 0 && flipProgress < 0.5;
  const upperStaticText = currentText;
  const lowerStaticText = isFlippingFirstHalf ? prevText : currentText;
  const flapText = isFlippingFirstHalf ? prevText : currentText;

  const halfHeight = dims.height / 2;

  const digitTextStyle: React.CSSProperties = {
    fontFamily: `${antonFont}, Impact, sans-serif`,
    fontSize: dims.font,
    lineHeight: `${dims.height}px`,
    letterSpacing: "0.04em",
    color: "#F8F3E6",
    textAlign: "center",
    whiteSpace: "nowrap",
    textShadow: "0 2px 6px rgba(0,0,0,0.8)",
  };

  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        transform: "translate(-50%, -50%)",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 14,
        pointerEvents: "none",
        zIndex,
      }}
    >
      {/* Brass housing */}
      <div
        style={{
          padding: 12,
          borderRadius: 18,
          background: `linear-gradient(155deg, #F0D28B 0%, ${accentColor} 40%, #6D4E19 100%)`,
          boxShadow:
            "0 24px 48px rgba(0, 0, 0, 0.62), 0 6px 14px rgba(0, 0, 0, 0.45), inset 0 2px 3px rgba(255, 250, 224, 0.55)",
        }}
      >
        <div
          style={{
            position: "relative",
            height: dims.height,
            minWidth: 210,
            paddingLeft: dims.padX,
            paddingRight: dims.padX,
            borderRadius: 10,
            backgroundColor: "#141416",
            perspective: 750,
            overflow: "hidden",
            boxShadow: "inset 0 6px 18px rgba(0, 0, 0, 0.9)",
          }}
        >
          {/* Upper static half (shows target text) */}
          <div
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              top: 0,
              height: halfHeight,
              overflow: "hidden",
              background: "linear-gradient(180deg, #27272B 0%, #17171A 100%)",
              paddingLeft: dims.padX,
              paddingRight: dims.padX,
            }}
          >
            <div style={digitTextStyle}>{upperStaticText}</div>
          </div>

          {/* Lower static half */}
          <div
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              top: halfHeight,
              height: halfHeight,
              overflow: "hidden",
              background: "linear-gradient(180deg, #131316 0%, #1F1F23 100%)",
              paddingLeft: dims.padX,
              paddingRight: dims.padX,
            }}
          >
            <div style={{ ...digitTextStyle, marginTop: -halfHeight }}>
              {lowerStaticText}
            </div>
          </div>

          {/* Dynamic swinging flap */}
          {rawIdx > 0 && flipProgress < 1 && (
            <div
              style={{
                position: "absolute",
                left: 0,
                right: 0,
                top: isFlippingFirstHalf ? 0 : halfHeight,
                height: halfHeight,
                overflow: "hidden",
                background: isFlippingFirstHalf
                  ? "linear-gradient(180deg, #2D2D32 0%, #19191D 100%)"
                  : "linear-gradient(180deg, #16161A 0%, #242429 100%)",
                transformOrigin: isFlippingFirstHalf ? "center bottom" : "center top",
                transform: `rotateX(${(isFlippingFirstHalf ? topFlipDeg : bottomFlipDeg).toFixed(2)}deg)`,
                backfaceVisibility: "hidden",
                boxShadow: "0 8px 18px rgba(0, 0, 0, 0.55)",
                paddingLeft: dims.padX,
                paddingRight: dims.padX,
              }}
            >
              <div
                style={{
                  ...digitTextStyle,
                  marginTop: isFlippingFirstHalf ? 0 : -halfHeight,
                }}
              >
                {flapText}
              </div>
            </div>
          )}

          {/* Horizontal center hinge seam & brass pins */}
          <div
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              top: halfHeight - 2,
              height: 4,
              backgroundColor: "#060607",
              boxShadow: "0 1px 0 rgba(255,255,255,0.12)",
              zIndex: 6,
            }}
          />
          <div
            style={{
              position: "absolute",
              left: 8,
              top: halfHeight - 7,
              width: 10,
              height: 14,
              borderRadius: 3,
              background: accentColor,
              zIndex: 7,
            }}
          />
          <div
            style={{
              position: "absolute",
              right: 8,
              top: halfHeight - 7,
              width: 10,
              height: 14,
              borderRadius: 3,
              background: accentColor,
              zIndex: 7,
            }}
          />

          {/* Invisible spacer to reserve horizontal box width cleanly */}
          <div style={{ ...digitTextStyle, opacity: 0 }}>{currentText}</div>
        </div>
      </div>

      {label && (
        <div
          style={{
            padding: "6px 20px",
            borderRadius: 8,
            backgroundColor: "rgba(18, 16, 13, 0.88)",
            border: `2px solid ${accentColor}`,
            fontFamily: `${montserratFont}, sans-serif`,
            fontWeight: 900,
            fontSize: dims.labelFont,
            letterSpacing: "0.14em",
            textTransform: "uppercase",
            color: "#F3D999",
          }}
        >
          {label}
        </div>
      )}
    </div>
  );
};
