import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { montserratFont } from "../../components/paper/fonts";

export interface HinglishWordTiming {
  text: string;
  startFrame: number;
  endFrame: number;
  emphasis?: boolean;
}

export interface HinglishPhraseSegment {
  startFrame: number;
  endFrame: number;
  words: HinglishWordTiming[];
}

export interface TopHinglishCaptionsProps {
  phrases: HinglishPhraseSegment[];
  /** Top anchor offset (default "15.2%" — cleanly right below compact TopTitle, "not too big") */
  top?: string | number;
  /** Compact readable mobile caption size (default 34px) */
  fontSize?: number;
  /** Active word glow hex color (default #FFAE00) */
  activeColor?: string;
}

/**
 * Top Word-by-Word Trailing Hinglish Caption Strip:
 * - Positioned in top safe region so bottom 25% stays 100% clutter-free
 * - Shows a crisp dark glass pill with 3–5 Hinglish words
 * - Words trail progressively word-by-word:
 *   upcoming (subtle muted) -> active spoken (vibrant highlight) -> spoken (crisp pure white)
 */
export const TopHinglishCaptions: React.FC<TopHinglishCaptionsProps> = ({
  phrases,
  top = "15.2%",
  fontSize = 34,
  activeColor = "#FFAE00",
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const active = phrases.find((p) => frame >= p.startFrame && frame <= p.endFrame);
  if (!active) return null;

  const rel = frame - active.startFrame;
  const enter = spring({
    frame: rel,
    fps,
    config: { damping: 16, stiffness: 250, mass: 0.55 },
  });

  return (
    <div
      style={{
        position: "absolute",
        top,
        left: 44,
        right: 44,
        display: "flex",
        justifyContent: "center",
        pointerEvents: "none",
        zIndex: 75,
      }}
    >
      <div
        style={{
          display: "inline-flex",
          flexWrap: "wrap",
          justifyContent: "center",
          alignItems: "center",
          gap: "4px 12px",
          padding: "10px 24px",
          borderRadius: 16,
          backgroundColor: "rgba(6, 10, 18, 0.78)",
          border: "1.5px solid rgba(255, 255, 255, 0.16)",
          backdropFilter: "blur(8px)",
          boxShadow: "0 10px 26px rgba(0, 0, 0, 0.55)",
          transform: `translateY(${interpolate(enter, [0, 1], [-8, 0])}px) scale(${interpolate(
            enter,
            [0, 1],
            [0.95, 1]
          )})`,
          opacity: interpolate(rel, [0, 4], [0, 1], { extrapolateRight: "clamp" }),
          maxWidth: 960,
        }}
      >
        {active.words.map((w, idx) => {
          const isCurrent = frame >= w.startFrame && frame < w.endFrame;
          const isSpokenTrail = frame >= w.endFrame;

          const color = isCurrent
            ? activeColor
            : isSpokenTrail
            ? w.emphasis
              ? "#FFAE00"
              : "#FFFFFF"
            : "rgba(255, 255, 255, 0.36)";

          return (
            <span
              key={idx}
              style={{
                fontFamily: montserratFont,
                fontWeight: 800,
                fontSize,
                lineHeight: 1.24,
                letterSpacing: "0.3px",
                color,
                transform: isCurrent ? "scale(1.06)" : "scale(1)",
                display: "inline-block",
                textShadow: isCurrent
                  ? `0 2px 12px ${activeColor}66, 0 2px 4px rgba(0,0,0,0.9)`
                  : "0 2px 4px rgba(0,0,0,0.85)",
              }}
            >
              {w.text}
            </span>
          );
        })}
      </div>
    </div>
  );
};
