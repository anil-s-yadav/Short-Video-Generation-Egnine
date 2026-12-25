import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";

const { fontFamily: watermarkFont } = loadInter("normal", {
  weights: ["600", "700"],
  subsets: ["latin"],
  ignoreTooManyRequestsWarning: true,
});

/**
 * Global Meanwhile Mayank film cohesion layer:
 * - Subtle radial edge vignette
 * - Ultra-light animated film grain (`opacity: 0.035`)
 * - Semi-transparent `@NovelFacts` watermark (top-left safe zone `top: 110px, left: 54px`, `opacity: 0.32`)
 */
export const FilmOverlay: React.FC = () => {
  const frame = useCurrentFrame();
  // Shift noise seed gently every 2 frames for natural organic 16mm grain
  const seed = Math.floor(frame / 2) % 97;

  return (
    <AbsoluteFill style={{ pointerEvents: "none", zIndex: 90 }}>
      {/* Radial edge vignette */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "radial-gradient(ellipse at 50% 48%, rgba(0, 0, 0, 0) 46%, rgba(4, 7, 10, 0.24) 76%, rgba(2, 4, 6, 0.56) 100%)",
        }}
      />

      {/* Ultra-light procedural film grain overlay */}
      <svg
        width="1080"
        height="1920"
        style={{ position: "absolute", inset: 0, opacity: 0.035, mixBlendMode: "overlay" }}
      >
        <filter id={`filmGrain-${seed}`}>
          <feTurbulence type="fractalNoise" baseFrequency="0.82" numOctaves="2" seed={seed} stitchTiles="stitch" />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="1080" height="1920" filter={`url(#filmGrain-${seed})`} />
      </svg>

      {/* Subtle @NovelFacts channel watermark (clear of Shorts UI) */}
      <div
        style={{
          position: "absolute",
          top: 110,
          left: 54,
          fontFamily: watermarkFont,
          fontWeight: 700,
          fontSize: 30,
          letterSpacing: "0.02em",
          color: "rgba(255, 255, 255, 0.32)",
          textShadow: "0 2px 10px rgba(0, 0, 0, 0.45)",
        }}
      >
        @NovelFacts
      </div>
    </AbsoluteFill>
  );
};
