import React from "react";
import { Easing, interpolate, useCurrentFrame } from "remotion";
import { WidgetSfx } from "../audio/sfxMap";

export interface LensWaypoint {
  x: number;
  y: number;
}

export interface MagnifierLensProps {
  /** Base map, photo, document, or SVG stage to inspect */
  children: React.ReactNode;
  width: number;
  height: number;
  /** Circular lens diameter in px (default 260) */
  lensSize?: number;
  /** Optical magnification factor inside circular mask (default 1.75) */
  zoom?: number;
  /** Path of center coordinates [px] across the inspected stage */
  path?: LensWaypoint[];
  startFrame?: number;
  durationFrames?: number;
  ringColor?: string;
  enableSfx?: boolean;
  sfxVolume?: number;
  style?: React.CSSProperties;
}

/**
 * Gliding Vector Magnifier with Real Optical Zoomed Circular Mask:
 * Renders the inspected surface and glides an angled glass magnifier across `path`,
 * magnifying the exact coordinates underneath inside a crisp circular clip mask.
 */
export const MagnifierLens: React.FC<MagnifierLensProps> = ({
  children,
  width,
  height,
  lensSize = 260,
  zoom = 1.75,
  path,
  startFrame = 0,
  durationFrames = 90,
  ringColor = "#E2E8F0",
  enableSfx = true,
  sfxVolume,
  style,
}) => {
  const frame = useCurrentFrame();

  const waypoints: LensWaypoint[] =
    path && path.length >= 2
      ? path
      : [
          { x: width * 0.28, y: height * 0.45 },
          { x: width * 0.55, y: height * 0.35 },
          { x: width * 0.72, y: height * 0.58 },
        ];

  const rel = frame - startFrame;
  const progress = interpolate(rel, [0, Math.max(1, durationFrames)], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });

  // Piecewise linear interpolation along waypoints
  const segCount = waypoints.length - 1;
  const scaled = progress * segCount;
  const segIdx = Math.min(segCount - 1, Math.floor(scaled));
  const segT = scaled - segIdx;
  const p0 = waypoints[segIdx];
  const p1 = waypoints[segIdx + 1];

  const lensX = p0.x + (p1.x - p0.x) * segT;
  const lensY = p0.y + (p1.y - p0.y) * segT;

  const enterOpacity = interpolate(rel, [0, 8], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const radius = lensSize / 2;

  return (
    <>
      <WidgetSfx
        sfx="softWhoosh"
        from={startFrame}
        enabled={enableSfx}
        volume={sfxVolume}
      />

      <div
        style={{
          position: "relative",
          width,
          height,
          overflow: "hidden",
          borderRadius: 20,
          ...style,
        }}
      >
        {/* Base Content */}
        <div style={{ position: "absolute", inset: 0 }}>{children}</div>

        {/* Slight dim vignette outside lens to draw eye to inspection area */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            backgroundColor: "rgba(3, 6, 12, 0.25)",
            pointerEvents: "none",
          }}
        />

        {/* Gliding Magnifier Group */}
        <div
          style={{
            position: "absolute",
            left: lensX - radius,
            top: lensY - radius,
            width: lensSize,
            height: lensSize,
            opacity: enterOpacity,
            pointerEvents: "none",
            zIndex: 25,
          }}
        >
          {/* Angled Magnifier Handle */}
          <div
            style={{
              position: "absolute",
              left: lensSize * 0.78,
              top: lensSize * 0.78,
              width: 28,
              height: Math.round(lensSize * 0.56),
              borderRadius: 14,
              background: "linear-gradient(90deg, #1E293B 0%, #475569 45%, #0F172A 100%)",
              border: "3px solid #94A3B8",
              transformOrigin: "top center",
              transform: "rotate(-42deg)",
              boxShadow: "0 14px 26px rgba(0,0,0,0.68)",
            }}
          />

          {/* Zoomed Circular Mask */}
          <div
            style={{
              position: "absolute",
              inset: 0,
              borderRadius: "50%",
              overflow: "hidden",
              border: `10px solid ${ringColor}`,
              boxShadow:
                "0 22px 46px rgba(0, 0, 0, 0.75), inset 0 0 24px rgba(56, 189, 248, 0.35)",
              backgroundColor: "#0B0F19",
            }}
          >
            {/* Magnified clone aligned exactly to lens center */}
            <div
              style={{
                position: "absolute",
                width,
                height,
                left: radius - lensX * zoom,
                top: radius - lensY * zoom,
                transform: `scale(${zoom})`,
                transformOrigin: "top left",
              }}
            >
              {children}
            </div>

            {/* Curved optical glass reflection highlight */}
            <svg
              width={lensSize}
              height={lensSize}
              viewBox={`0 0 ${lensSize} ${lensSize}`}
              style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
            >
              <path
                d={`M ${lensSize * 0.18} ${lensSize * 0.42} A ${lensSize * 0.36} ${
                  lensSize * 0.36
                } 0 0 1 ${lensSize * 0.48} ${lensSize * 0.14}`}
                fill="none"
                stroke="rgba(255,255,255,0.45)"
                strokeWidth="7"
                strokeLinecap="round"
              />
            </svg>
          </div>
        </div>
      </div>
    </>
  );
};
