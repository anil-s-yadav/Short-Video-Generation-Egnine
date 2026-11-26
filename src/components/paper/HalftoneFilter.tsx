import React from "react";

export interface HalftoneFilterProps {
  dotSize?: number;
  spacing?: number;
  opacity?: number;
  tint?: "warm" | "emerald" | "crimson" | "none";
}

/**
 * Newspaper / comic-book halftone dot matrix overlay with aged print patina.
 * Uses pure CSS radial gradients for crisp, ultra-fast 60fps rendering.
 */
export const HalftoneFilter: React.FC<HalftoneFilterProps> = ({
  dotSize = 1.6,
  spacing = 7,
  opacity = 0.24,
  tint = "warm",
}) => {
  const tintBg =
    tint === "emerald"
      ? "linear-gradient(135deg, rgba(16,185,129,0.22) 0%, rgba(13,13,16,0.45) 100%)"
      : tint === "crimson"
      ? "linear-gradient(135deg, rgba(225,29,72,0.24) 0%, rgba(13,13,16,0.45) 100%)"
      : tint === "warm"
      ? "linear-gradient(135deg, rgba(239,230,213,0.12) 0%, rgba(13,13,16,0.3) 100%)"
      : "transparent";

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        pointerEvents: "none",
        zIndex: 4,
      }}
    >
      {/* Color print tint */}
      {tint !== "none" && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: tintBg,
            mixBlendMode: "multiply",
          }}
        />
      )}

      {/* Halftone comic dot screen */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          opacity,
          backgroundImage: `radial-gradient(#0D0D10 ${dotSize}px, transparent ${dotSize + 0.4}px)`,
          backgroundSize: `${spacing}px ${spacing}px`,
          mixBlendMode: "multiply",
        }}
      />

      {/* Subtle scanline / newsprint fiber */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          opacity: 0.14,
          backgroundImage:
            "repeating-linear-gradient(0deg, rgba(239,230,213,0.12) 0px, transparent 1px, transparent 4px)",
        }}
      />
    </div>
  );
};
