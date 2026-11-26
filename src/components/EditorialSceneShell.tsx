import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { bebasFont } from "./paper/fonts";
import { EditorialStyleId, getEditorialTheme } from "../styles/editorialThemes";

export interface EditorialSceneShellProps {
  styleId?: EditorialStyleId;
  accentColor?: string;
  globalFrame?: number;
  totalFrames?: number;
  channelMark?: string;
  /** Optional full-bleed background visual slot (B-roll or photo) */
  backgroundSlot?: React.ReactNode;
  children: React.ReactNode;
}

/**
 * Lightweight, hardware-friendly editorial shell for 9:16 YouTube Shorts.
 * Avoids heavy full-screen CSS filters/mix-blend passes for fast renders
 * while giving every frame tactile depth, subtle grain, progress bar, and safe zones.
 */
export const EditorialSceneShell: React.FC<EditorialSceneShellProps> = ({
  styleId = "kinetic-noir",
  accentColor,
  globalFrame,
  totalFrames = 900,
  channelMark = "NOVEL FACTS",
  backgroundSlot,
  children,
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const theme = getEditorialTheme(styleId);
  const accent = accentColor || theme.accentPrimary;

  // Deterministic stepped cadence (paper-mystery) or smooth cinema push-in
  const isStepped = theme.cadenceFps !== null;
  const step = isStepped
    ? Math.floor(frame / Math.max(1, Math.round(fps / (theme.cadenceFps || 10))))
    : 0;

  const shiftX = isStepped ? Math.sin(step * 12.7) * 5 : 0;
  const shiftY = isStepped ? Math.cos(step * 7.3) * 5 : 0;
  const pushScale = isStepped
    ? 1.03
    : interpolate(frame, [0, Math.max(1, durationInFrames)], [1.0, theme.cameraPushScale], {
        extrapolateRight: "clamp",
      });

  // Fast dual-layer grain micro-offset without expensive mix-blend-mode
  const grainOffsetX = ((frame * 17) % 48) - 24;
  const grainOffsetY = ((frame * 29) % 48) - 24;

  const effectiveFrame = globalFrame !== undefined ? globalFrame : frame;
  const progressPct = Math.min(100, Math.max(0, (effectiveFrame / Math.max(1, totalFrames)) * 100));

  return (
    <div
      style={{
        position: "relative",
        width: 1080,
        height: 1920,
        backgroundColor: theme.bgBase,
        overflow: "hidden",
      }}
    >
      {/* Background Layer with Continuous Camera Motion */}
      <div
        style={{
          position: "absolute",
          inset: -20,
          translate: `${shiftX}px ${shiftY}px`,
          scale: pushScale,
        }}
      >
        {backgroundSlot ? (
          backgroundSlot
        ) : (
          <div
            style={{
              width: "100%",
              height: "100%",
              background: `radial-gradient(circle at 50% 40%, ${accent}26 0%, ${theme.bgBase} 62%, #020305 100%)`,
            }}
          />
        )}
      </div>

      {/* Lightweight Film / Paper Texture Speckle Layer */}
      <div
        style={{
          position: "absolute",
          inset: -50,
          opacity: 0.08,
          translate: `${grainOffsetX}px ${grainOffsetY}px`,
          backgroundImage:
            "radial-gradient(rgba(255,255,255,0.45) 1px, transparent 1.2px), radial-gradient(rgba(255,255,255,0.22) 1px, transparent 1.2px)",
          backgroundSize: "34px 34px, 53px 53px",
          backgroundPosition: "0 0, 14px 21px",
          pointerEvents: "none",
        }}
      />

      {/* Top & Bottom Edge Vignettes for Shorts UI Safe Zones */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          height: 260,
          background: `linear-gradient(to bottom, rgba(3,4,7,${theme.vignetteStrength}) 0%, transparent 100%)`,
          pointerEvents: "none",
          zIndex: 5,
        }}
      />
      <div
        style={{
          position: "absolute",
          bottom: 0,
          left: 0,
          right: 0,
          height: 500,
          background: `linear-gradient(to top, rgba(3,4,7,${theme.vignetteStrength}) 0%, rgba(3,4,7,0.48) 55%, transparent 100%)`,
          pointerEvents: "none",
          zIndex: 5,
        }}
      />

      {/* Scene Foreground */}
      {children}

      {/* Top Progress Bar */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          height: 7,
          backgroundColor: "rgba(255,255,255,0.1)",
          zIndex: 100,
        }}
      >
        <div
          style={{
            width: `${progressPct}%`,
            height: "100%",
            background: `linear-gradient(90deg, ${theme.accentPrimary}, ${theme.accentSecondary})`,
          }}
        />
      </div>

      {/* Top-Left Safe-Zone Channel Watermark */}
      {channelMark && (
        <div
          style={{
            position: "absolute",
            top: 96,
            left: 48,
            display: "flex",
            alignItems: "center",
            gap: 10,
            padding: "6px 16px",
            backgroundColor: "rgba(9, 10, 14, 0.72)",
            border: "1px solid rgba(255,255,255,0.16)",
            zIndex: 95,
          }}
        >
          <div
            style={{
              width: 9,
              height: 9,
              borderRadius: "50%",
              backgroundColor: accent,
            }}
          />
          <span
            style={{
              fontFamily: bebasFont,
              fontSize: 28,
              letterSpacing: "3px",
              color: theme.textColor,
              textTransform: "uppercase",
            }}
          >
            {channelMark}
          </span>
        </div>
      )}
    </div>
  );
};
