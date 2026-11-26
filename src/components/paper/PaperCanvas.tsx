import React from "react";
import { Img, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { bebasFont } from "./fonts";

export interface PaperCanvasProps {
  accentGlow?: string;
  accentPosition?: "center" | "top" | "bottom";
  globalFrame?: number;
  totalFrames?: number;
  showWatermark?: boolean;
  showProgressBar?: boolean;
  wiggleStrength?: number;
  children?: React.ReactNode;
}

/**
 * Stop-motion dark crumpled charcoal paper background with 10fps tactile
 * paper shift (updates every 6 frames @ 60fps), subtle grain, and vignette.
 */
export const PaperCanvas: React.FC<PaperCanvasProps> = ({
  accentGlow = "#10B981",
  accentPosition = "center",
  globalFrame,
  totalFrames = 5260,
  showWatermark = true,
  showProgressBar = true,
  wiggleStrength = 1,
  children,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // 10fps stepped stop-motion cadence (updates every 6 frames at 60fps)
  const stepFrames = Math.max(1, Math.round(fps / 10));
  const step = Math.floor(frame / stepFrames);

  // Deterministic pseudo-random offset per step
  const s1 = Math.sin(step * 12.9898) * 43758.5453;
  const r1 = s1 - Math.floor(s1);
  const s2 = Math.sin(step * 78.233) * 43758.5453;
  const r2 = s2 - Math.floor(s2);
  const s3 = Math.sin(step * 39.346) * 43758.5453;
  const r3 = s3 - Math.floor(s3);

  const bgShiftX = (r1 - 0.5) * 14 * wiggleStrength;
  const bgShiftY = (r2 - 0.5) * 14 * wiggleStrength;
  const bgRotate = (r3 - 0.5) * 0.9 * wiggleStrength;
  const bgScale = 1.045 + r1 * 0.012;

  const effectiveFrame = globalFrame !== undefined ? globalFrame : frame;
  const progressPct = Math.min(100, Math.max(0, (effectiveFrame / Math.max(1, totalFrames)) * 100));

  const glowTop =
    accentPosition === "top" ? "26%" : accentPosition === "bottom" ? "64%" : "44%";

  return (
    <div
      style={{
        position: "relative",
        width: 1080,
        height: 1920,
        backgroundColor: "#0D0D10",
        overflow: "hidden",
      }}
    >
      {/* Crumpled Charcoal Paper Background with 10fps Stop-Motion Wiggle */}
      <div
        style={{
          position: "absolute",
          inset: -20,
          translate: `${bgShiftX}px ${bgShiftY}px`,
          rotate: `${bgRotate}deg`,
          scale: bgScale,
          filter: "contrast(1.12) brightness(0.92)",
        }}
      >
        <Img
          src={staticFile("doom-mask/bg-paper.jpg")}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
          }}
        />
      </div>

      {/* Atmospheric Spotlight / Accent Tint */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: `radial-gradient(circle at 50% ${glowTop}, ${accentGlow}28 0%, rgba(13,13,16,0.35) 55%, rgba(13,13,16,0.88) 100%)`,
          pointerEvents: "none",
        }}
      />

      {/* Stepped 10fps Subtle Paper Fiber / Ink Speckle Grain */}
      <div
        style={{
          position: "absolute",
          inset: -60,
          opacity: 0.12,
          translate: `${(r2 - 0.5) * 40}px ${(r3 - 0.5) * 40}px`,
          backgroundImage:
            "radial-gradient(rgba(239,230,213,0.35) 1px, transparent 1.2px), radial-gradient(rgba(239,230,213,0.2) 1px, transparent 1.2px)",
          backgroundSize: "38px 38px, 61px 61px",
          backgroundPosition: "0 0, 17px 23px",
          pointerEvents: "none",
          mixBlendMode: "overlay",
        }}
      />

      {/* Heavy Edge Vignette keeping top 12% & bottom 22% dark for UI readability */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          height: 240,
          background: "linear-gradient(to bottom, rgba(13,13,16,0.85) 0%, transparent 100%)",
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
          height: 440,
          background: "linear-gradient(to top, rgba(13,13,16,0.92) 0%, rgba(13,13,16,0.5) 55%, transparent 100%)",
          pointerEvents: "none",
          zIndex: 5,
        }}
      />

      {/* Scene Content */}
      {children}

      {/* Top Progress Bar (Very top edge) */}
      {showProgressBar && (
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            height: 7,
            backgroundColor: "rgba(239,230,213,0.14)",
            zIndex: 70,
            pointerEvents: "none",
          }}
        >
          <div
            style={{
              width: `${progressPct}%`,
              height: "100%",
              background: "linear-gradient(90deg, #10B981 0%, #F59E0B 60%, #E11D48 100%)",
              boxShadow: "0 0 14px rgba(16,185,129,0.7)",
            }}
          />
        </div>
      )}

      {/* Subtle Paper Brand Watermark inside safe top-left header */}
      {showWatermark && (
        <div
          style={{
            position: "absolute",
            top: 72,
            left: 48,
            display: "flex",
            alignItems: "center",
            gap: 10,
            padding: "6px 16px",
            backgroundColor: "rgba(239, 230, 213, 0.12)",
            border: "1.5px solid rgba(214, 194, 159, 0.35)",
            rotate: "-1.5deg",
            boxShadow: "0 6px 16px rgba(0,0,0,0.65)",
            zIndex: 65,
            pointerEvents: "none",
          }}
        >
          <div
            style={{
              width: 10,
              height: 10,
              borderRadius: "50%",
              backgroundColor: "#10B981",
              boxShadow: "0 0 10px #10B981",
            }}
          />
          <span
            style={{
              fontFamily: bebasFont,
              fontSize: 28,
              letterSpacing: "3px",
              color: "#EFE6D5",
              textTransform: "uppercase",
              textShadow: "0 2px 6px rgba(0,0,0,0.9)",
            }}
          >
            NOVEL FACTS // CASE DOOM
          </span>
        </div>
      )}
    </div>
  );
};
