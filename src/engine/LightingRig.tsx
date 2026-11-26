import React from "react";
import { Img, interpolate, OffthreadVideo, staticFile, useCurrentFrame } from "remotion";

export type LightingPreset =
  | "neutral"
  | "night"
  | "morning-sunbeam"
  | "dramatic-dim"
  | "alert-red";

export interface LightingRigProps {
  /** Base room/environment asset (relative to public/ or full URL) */
  startImage?: string;
  /** Optional paired target environment asset for locked Day/Night crossfade */
  endImage?: string;
  /** Direct normalized progress (0..1) for crossfade between startImage and endImage */
  crossfadeProgress?: number;
  /** Frame range [startFrame, endFrame] to automatically drive 0 -> 1 crossfade */
  crossfadeFrames?: [number, number];
  /** Programmatic lighting grade & atmospheric overlay */
  preset?: LightingPreset;
  /** Overlay strength (0..1, default 1) */
  intensity?: number;
  /** Optional custom content underneath the lighting overlay when not using startImage */
  children?: React.ReactNode;
}

const isVideoAsset = (src: string): boolean => /\.(mp4|webm|mov|m4v)(\?.*)?$/i.test(src);

const resolveSrc = (src: string): string => {
  const trimmed = src.trim();
  if (/^https?:\/\//i.test(trimmed) || trimmed.startsWith("/")) {
    return trimmed;
  }
  return staticFile(trimmed);
};

const renderMediaLayer = (src: string, opacity: number) => {
  const resolved = resolveSrc(src);
  const style: React.CSSProperties = {
    position: "absolute",
    inset: 0,
    width: "100%",
    height: "100%",
    objectFit: "cover",
    opacity,
  };
  if (isVideoAsset(src)) {
    return <OffthreadVideo src={resolved} muted style={style} />;
  }
  return <Img src={resolved} style={style} />;
};

/**
 * 2.5D Lighting & Locked Day/Night Crossfade Rig:
 * - Crossfades matched room pairs (opacity 0 -> 1) cleanly in sync with time widgets
 * - Applies hardware-friendly multiply tints, diagonal morning sunbeams, or dramatic dim desaturation
 */
export const LightingRig: React.FC<LightingRigProps> = ({
  startImage,
  endImage,
  crossfadeProgress,
  crossfadeFrames,
  preset = "neutral",
  intensity = 1,
  children,
}) => {
  const frame = useCurrentFrame();
  const safeIntensity = Math.max(0, Math.min(1, intensity));

  let mix = 0;
  if (typeof crossfadeProgress === "number") {
    mix = Math.max(0, Math.min(1, crossfadeProgress));
  } else if (crossfadeFrames) {
    const [s, e] = crossfadeFrames;
    mix = interpolate(frame, [s, Math.max(s + 1, e)], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
  }

  // Compute CSS filter on base imagery according to lighting preset
  let baseFilter = "none";
  if (preset === "dramatic-dim") {
    const b = 1 - 0.65 * safeIntensity; // down to 0.35
    const sat = 1 - safeIntensity; // down to 0
    baseFilter = `brightness(${b.toFixed(3)}) saturate(${sat.toFixed(3)})`;
  } else if (preset === "night") {
    const b = 1 - 0.42 * safeIntensity;
    const sat = 1 - 0.25 * safeIntensity;
    baseFilter = `brightness(${b.toFixed(3)}) saturate(${sat.toFixed(3)})`;
  } else if (preset === "morning-sunbeam") {
    const b = 1 + 0.08 * safeIntensity;
    const sat = 1 + 0.14 * safeIntensity;
    baseFilter = `brightness(${b.toFixed(3)}) saturate(${sat.toFixed(3)})`;
  } else if (preset === "alert-red") {
    const b = 1 - 0.24 * safeIntensity;
    const sat = 1 - 0.15 * safeIntensity;
    baseFilter = `brightness(${b.toFixed(3)}) saturate(${sat.toFixed(3)})`;
  }

  // Subtle alert breathing pulse for alert-red
  const alertPulse =
    preset === "alert-red" ? 0.85 + 0.15 * Math.sin(frame * 0.16) : 1;

  return (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden" }}>
      {/* Base Media + Locked Day/Night Pair */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          filter: baseFilter,
        }}
      >
        {children}
        {startImage && renderMediaLayer(startImage, 1)}
        {endImage && mix > 0.001 && renderMediaLayer(endImage, mix)}
      </div>

      {/* Night Multiply Grade & Cool Ambient Rim */}
      {preset === "night" && safeIntensity > 0.01 && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            background:
              "linear-gradient(180deg, rgba(10, 22, 58, 0.72) 0%, rgba(6, 12, 32, 0.58) 55%, rgba(4, 7, 18, 0.82) 100%)",
            mixBlendMode: "multiply",
            opacity: safeIntensity,
            pointerEvents: "none",
          }}
        />
      )}

      {/* Morning Sunbeam Diagonal Volumetric Light Rays */}
      {preset === "morning-sunbeam" && safeIntensity > 0.01 && (
        <>
          <div
            style={{
              position: "absolute",
              inset: 0,
              background:
                "linear-gradient(125deg, rgba(255, 220, 140, 0.42) 0%, rgba(255, 184, 77, 0.16) 42%, rgba(255, 160, 60, 0) 74%)",
              opacity: safeIntensity,
              pointerEvents: "none",
            }}
          />
          <div
            style={{
              position: "absolute",
              inset: "-15%",
              background:
                "repeating-linear-gradient(122deg, rgba(255, 236, 179, 0.14) 0px, rgba(255, 236, 179, 0.14) 90px, transparent 90px, transparent 210px)",
              opacity: 0.65 * safeIntensity,
              pointerEvents: "none",
            }}
          />
        </>
      )}

      {/* Dramatic Dim Spotlight Vignette */}
      {preset === "dramatic-dim" && safeIntensity > 0.01 && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            background:
              "radial-gradient(circle at 50% 44%, rgba(0,0,0,0.05) 18%, rgba(0,0,0,0.55) 62%, rgba(0,0,0,0.92) 100%)",
            opacity: safeIntensity,
            pointerEvents: "none",
          }}
        />
      )}

      {/* Alert Red Multiply + Threat Vignette */}
      {preset === "alert-red" && safeIntensity > 0.01 && (
        <>
          <div
            style={{
              position: "absolute",
              inset: 0,
              backgroundColor: "rgba(185, 28, 28, 0.52)",
              mixBlendMode: "multiply",
              opacity: safeIntensity * alertPulse,
              pointerEvents: "none",
            }}
          />
          <div
            style={{
              position: "absolute",
              inset: 0,
              background:
                "radial-gradient(circle at 50% 45%, transparent 32%, rgba(255, 59, 48, 0.34) 100%)",
              opacity: safeIntensity * alertPulse,
              pointerEvents: "none",
            }}
          />
        </>
      )}
    </div>
  );
};
