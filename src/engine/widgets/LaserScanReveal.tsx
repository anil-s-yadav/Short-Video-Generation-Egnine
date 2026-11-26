import React from "react";
import { Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { WidgetSfx } from "../audio/sfxMap";

export interface LaserScanRevealProps {
  /** Content revealed as the vertical cyan beam sweeps across */
  children: React.ReactNode;
  /** Optional base layer visible before the laser scans (e.g. blurred/redacted card) */
  underlay?: React.ReactNode;
  /** Frame when laser sweep begins (default 0) */
  startFrame?: number;
  /** Duration of sweep in frames (default 48) */
  durationFrames?: number;
  /** Beam hex color (default #22D3EE cyan) */
  beamColor?: string;
  width: number;
  height: number;
  borderRadius?: number;
  enableSfx?: boolean;
  sfxVolume?: number;
  style?: React.CSSProperties;
}

/**
 * Laser Scan Reveal Widget:
 * Vertical cyan laser beam with trailing light bloom synced to a clean CSS `clip-path` reveal
 * and paired with `laser-sweep.mp3` physical foley.
 */
export const LaserScanReveal: React.FC<LaserScanRevealProps> = ({
  children,
  underlay,
  startFrame = 0,
  durationFrames = 48,
  beamColor = "#22D3EE",
  width,
  height,
  borderRadius = 20,
  enableSfx = true,
  sfxVolume,
  style,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const rel = frame - startFrame;
  const p = interpolate(rel, [0, Math.max(1, durationFrames)], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.quad),
  });

  const isScanning = rel >= 0 && rel <= durationFrames;
  const beamX = p * width;
  const beamOpacity = isScanning
    ? interpolate(rel, [0, 5, durationFrames - 6, durationFrames], [0, 1, 1, 0], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })
    : 0;

  return (
    <>
      <WidgetSfx
        sfx="laserSweep"
        from={startFrame}
        durationInFrames={Math.max(24, durationFrames + 10)}
        enabled={enableSfx}
        volume={sfxVolume}
      />

      <div
        style={{
          position: "relative",
          width,
          height,
          borderRadius,
          overflow: "hidden",
          boxShadow: "0 22px 48px rgba(0, 0, 0, 0.65)",
          ...style,
        }}
      >
        {/* Optional pre-scan underlay */}
        {underlay && (
          <div style={{ position: "absolute", inset: 0 }}>{underlay}</div>
        )}

        {/* Revealed content clipped cleanly behind the scanning laser */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            clipPath: `inset(0 ${(1 - p) * 100}% 0 0)`,
          }}
        >
          {children}
        </div>

        {/* Trailing Cyan Energy Halo + Crisp Vertical Laser Beam */}
        {beamOpacity > 0.01 && (
          <div
            style={{
              position: "absolute",
              top: 0,
              bottom: 0,
              left: beamX,
              transform: "translateX(-100%)",
              width: 90,
              opacity: beamOpacity,
              pointerEvents: "none",
              zIndex: 20,
            }}
          >
            {/* Soft Scan Trail */}
            <div
              style={{
                position: "absolute",
                inset: 0,
                background: `linear-gradient(90deg, transparent 0%, ${beamColor}44 82%, ${beamColor}AA 100%)`,
              }}
            />
            {/* Core Laser Line */}
            <div
              style={{
                position: "absolute",
                top: 0,
                bottom: 0,
                right: -3,
                width: 6,
                backgroundColor: "#ECFEFF",
                boxShadow: `0 0 18px ${beamColor}, 0 0 38px ${beamColor}`,
              }}
            />
          </div>
        )}
      </div>
    </>
  );
};
