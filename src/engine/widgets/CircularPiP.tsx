import React from "react";
import { Img, interpolate, OffthreadVideo, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { bebasFont } from "../../components/paper/fonts";
import { WidgetSfx } from "../audio/sfxMap";

export interface CircularPiPProps {
  /** Image or video path relative to public/ or full URL */
  src?: string;
  /** Optional custom React/SVG content inside the circular bubble */
  children?: React.ReactNode;
  /** Diameter in px (default 340) */
  size?: number;
  borderWidth?: number;
  borderColor?: string;
  /** Internal zoom start -> end inside the circular mask */
  zoomFrom?: number;
  zoomTo?: number;
  /** Focus objectPosition inside circle (e.g. "50% 25%") */
  objectPosition?: string;
  /** Optional caption pill anchored at bottom edge of circle */
  label?: string;
  labelBgColor?: string;
  delayFrames?: number;
  enableSfx?: boolean;
  sfxVolume?: number;
  style?: React.CSSProperties;
}

const isVideoAsset = (src: string): boolean => /\.(mp4|webm|mov|m4v)(\?.*)?$/i.test(src);

const resolveSrc = (src: string): string => {
  const trimmed = src.trim();
  if (/^https?:\/\//i.test(trimmed) || trimmed.startsWith("/")) {
    return trimmed;
  }
  return staticFile(trimmed);
};

/**
 * White-Bordered Circular Zoom Bubble (PiP):
 * Pops in cleanly with spring physics, zooms smoothly inside the circular frame,
 * and casts a deep realistic shadow over the scene behind it.
 */
export const CircularPiP: React.FC<CircularPiPProps> = ({
  src,
  children,
  size = 340,
  borderWidth = 10,
  borderColor = "#FFFFFF",
  zoomFrom = 1.1,
  zoomTo = 1.32,
  objectPosition = "50% 35%",
  label,
  labelBgColor = "#FF3B30",
  delayFrames = 0,
  enableSfx = true,
  sfxVolume,
  style,
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const rel = frame - delayFrames;
  if (rel < 0) return null;

  const enter = spring({
    frame: rel,
    fps,
    config: { damping: 13, stiffness: 205, mass: 0.75 },
  });

  const zoom = interpolate(
    frame,
    [delayFrames, Math.max(delayFrames + 1, durationInFrames)],
    [zoomFrom, zoomTo],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  const floatY = Math.sin(rel * 0.05) * 5;

  return (
    <>
      <WidgetSfx
        sfx="uiPop"
        from={delayFrames}
        enabled={enableSfx}
        volume={sfxVolume}
      />
      <div
        style={{
          position: "relative",
          width: size,
          height: size,
          transform: `scale(${interpolate(enter, [0, 1], [0.55, 1])}) translateY(${floatY}px)`,
          opacity: interpolate(rel, [0, 5], [0, 1], { extrapolateRight: "clamp" }),
          filter: "drop-shadow(0 24px 40px rgba(0, 0, 0, 0.75))",
          ...style,
        }}
      >
        {/* White-Bordered Circular Frame */}
        <div
          style={{
            width: "100%",
            height: "100%",
            borderRadius: "50%",
            border: `${borderWidth}px solid ${borderColor}`,
            overflow: "hidden",
            backgroundColor: "#0F172A",
            position: "relative",
          }}
        >
          <div
            style={{
              width: "100%",
              height: "100%",
              transform: `scale(${zoom})`,
              transformOrigin: objectPosition,
            }}
          >
            {src &&
              (isVideoAsset(src) ? (
                <OffthreadVideo
                  src={resolveSrc(src)}
                  muted
                  style={{
                    width: "100%",
                    height: "100%",
                    objectFit: "cover",
                    objectPosition,
                  }}
                />
              ) : (
                <Img
                  src={resolveSrc(src)}
                  style={{
                    width: "100%",
                    height: "100%",
                    objectFit: "cover",
                    objectPosition,
                  }}
                />
              ))}
            {children}
          </div>

          {/* Subtle curved glass sheen */}
          <div
            style={{
              position: "absolute",
              inset: 0,
              borderRadius: "50%",
              background:
                "linear-gradient(135deg, rgba(255,255,255,0.22) 0%, transparent 40%, rgba(0,0,0,0.28) 100%)",
              pointerEvents: "none",
            }}
          />
        </div>

        {/* Optional Bottom Callout Badge */}
        {label && (
          <div
            style={{
              position: "absolute",
              bottom: -14,
              left: "50%",
              transform: "translateX(-50%)",
              backgroundColor: labelBgColor,
              border: `3px solid ${borderColor}`,
              borderRadius: 999,
              padding: "4px 22px",
              whiteSpace: "nowrap",
              boxShadow: "0 8px 18px rgba(0,0,0,0.55)",
            }}
          >
            <span
              style={{
                fontFamily: bebasFont,
                fontSize: 26,
                letterSpacing: "2.5px",
                color: "#FFFFFF",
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
