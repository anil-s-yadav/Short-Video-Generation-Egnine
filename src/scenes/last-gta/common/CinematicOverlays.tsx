import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { bebasFont, montserratFont } from "../fonts";

interface CinematicOverlaysProps {
  showProgress?: boolean;
  totalFrames?: number;
  currentGlobalFrame?: number;
}

export const CinematicOverlays: React.FC<CinematicOverlaysProps> = ({
  showProgress = true,
  totalFrames = 1812,
  currentGlobalFrame,
}) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const effectiveFrame = currentGlobalFrame !== undefined ? currentGlobalFrame : frame;
  const effectiveTotal = totalFrames || durationInFrames;

  // Film grain flicker
  const grainOpacity = interpolate(
    (frame % 4),
    [0, 1, 2, 3],
    [0.04, 0.07, 0.05, 0.08]
  );

  // Subtle pulsing neon edge glow
  const pulse = Math.sin(frame * 0.1) * 0.5 + 0.5;
  const leakOpacity = interpolate(pulse, [0, 1], [0.03, 0.08]);

  // Top progress calculation
  const progressPercent = Math.min(100, Math.max(0, (effectiveFrame / effectiveTotal) * 100));

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        pointerEvents: "none",
        zIndex: 40,
      }}
    >
      {/* 1. Subtle Animated Film Grain using SVG noise filter */}
      <svg
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          opacity: grainOpacity,
          mixBlendMode: "overlay",
        }}
      >
        <filter id="cinematic-grain">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.8"
            numOctaves="3"
            stitchTiles="stitch"
          />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="100%" height="100%" filter="url(#cinematic-grain)" />
      </svg>

      {/* 2. Deep Cinematic Radial Vignette */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "radial-gradient(circle at 50% 50%, rgba(0,0,0,0) 40%, rgba(0,0,0,0.65) 85%, rgba(0,0,0,0.92) 100%)",
        }}
      />

      {/* 3. Top and Bottom Atmospheric Gradients for Text Contrast */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          height: 320,
          background:
            "linear-gradient(to bottom, rgba(0,0,0,0.7) 0%, rgba(0,0,0,0.2) 65%, transparent 100%)",
        }}
      />
      <div
        style={{
          position: "absolute",
          bottom: 0,
          left: 0,
          right: 0,
          height: 600,
          background:
            "linear-gradient(to top, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0.4) 60%, transparent 100%)",
        }}
      />

      {/* 4. Subtle Magenta / Cyan Neon Light Leak Accent */}
      <div
        style={{
          position: "absolute",
          top: -100,
          right: -100,
          width: 500,
          height: 500,
          borderRadius: "50%",
          background: "radial-gradient(circle, rgba(236,72,153,0.35) 0%, transparent 70%)",
          opacity: leakOpacity,
          filter: "blur(60px)",
        }}
      />
      <div
        style={{
          position: "absolute",
          bottom: 100,
          left: -100,
          width: 500,
          height: 500,
          borderRadius: "50%",
          background: "radial-gradient(circle, rgba(6,182,212,0.3) 0%, transparent 70%)",
          opacity: leakOpacity,
          filter: "blur(60px)",
        }}
      />

      {/* 5. Top Safe Zone Progress Bar (YouTube Shorts safe) */}
      {showProgress && (
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            height: 7,
            backgroundColor: "rgba(255, 255, 255, 0.15)",
            zIndex: 50,
          }}
        >
          <div
            style={{
              width: `${progressPercent}%`,
              height: "100%",
              background: "linear-gradient(90deg, #EC4899 0%, #F59E0B 50%, #06B6D4 100%)",
              boxShadow: "0 0 16px rgba(245, 158, 11, 0.8)",
            }}
          />
        </div>
      )}

      {/* 6. Mobile Safe Zone Watermark: Moved down to top: 150px (clear of mobile Shorts UI) */}
      <div
        style={{
          position: "absolute",
          top: 150,
          left: 60,
          display: "flex",
          alignItems: "center",
          gap: 12,
          zIndex: 50,
          filter: "drop-shadow(0 3px 8px rgba(0,0,0,0.85))",
        }}
      >
        <div
          style={{
            width: 12,
            height: 12,
            borderRadius: "50%",
            backgroundColor: "#FF9F1C",
            boxShadow: "0 0 12px #FF9F1C",
          }}
        />
        <span
          style={{
            fontFamily: bebasFont,
            fontSize: 32,
            letterSpacing: "3px",
            color: "rgba(255, 255, 255, 0.9)",
            textTransform: "uppercase",
            textShadow: "0 2px 10px rgba(0,0,0,0.95)",
          }}
        >
          NOVEL FACTS
        </span>
      </div>
    </div>
  );
};

// Reusable High-Retention Cinematic Captions Component (Borderless Viral Style)
export interface CaptionSegment {
  text: string;
  startFrame: number;
  endFrame: number;
  highlightWord?: string;
}

export const CinematicCaptions: React.FC<{
  segments: CaptionSegment[];
}> = ({ segments }) => {
  const frame = useCurrentFrame();

  const currentSegment = segments.find(
    (s) => frame >= s.startFrame && frame < s.endFrame
  );

  if (!currentSegment) return null;

  // Words breakdown
  const words = currentSegment.text.split(" ");
  const duration = currentSegment.endFrame - currentSegment.startFrame;
  const localFrame = frame - currentSegment.startFrame;
  const wordIndex = Math.min(
    words.length - 1,
    Math.floor((localFrame / duration) * words.length)
  );

  return (
    <div
      style={{
        position: "absolute",
        bottom: 440,
        left: 0,
        right: 0,
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        zIndex: 45,
        pointerEvents: "none",
        padding: "0 40px",
      }}
    >
      {/* Borderless container - NO dark rounded box/pill! */}
      <div
        style={{
          maxWidth: 880,
          textAlign: "center",
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "center",
          alignItems: "center",
          gap: "12px 20px", // Even spacing between words
        }}
      >
        {words.map((w, idx) => {
          const isActive = idx === wordIndex;
          return (
            <span
              key={idx}
              style={{
                fontFamily: montserratFont,
                fontWeight: 900,
                fontSize: 50,
                letterSpacing: "0.03em",
                textTransform: "uppercase",
                color: isActive ? "#FF9F1C" : "#FFFFFF",
                transform: isActive ? "scale(1.14)" : "scale(1)",
                display: "inline-block",
                margin: "0 4px",
                transition: "transform 0.08s ease-out, color 0.08s ease-out",
                paintOrder: "stroke fill",
                WebkitTextStroke: isActive ? "8px #000000" : "7px #000000",
                textShadow: isActive
                  ? "0 0 35px rgba(255,159,28,0.95), 0 5px 22px rgba(0,0,0,1)"
                  : "0 5px 22px rgba(0,0,0,1), 0 0 12px rgba(0,0,0,0.9)",
              }}
            >
              {w}
            </span>
          );
        })}
      </div>
    </div>
  );
};
