import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { HINDI_CAPTION_FONT } from "./fonts";

export interface TimelineCaptionWord {
  word: string;
  cleanWord: string;
  startSec: number;
  endSec: number;
  startFrame: number;
  endFrame: number;
  highlightColor: string | null;
}

export interface TimelineCaptionChunk {
  id: number;
  sceneId: number;
  text: string;
  startSec: number;
  endSec: number;
  startFrame: number;
  endFrame: number;
  words: TimelineCaptionWord[];
}

export interface FraudCaptionsProps {
  captions: TimelineCaptionChunk[];
}

/**
 * Viral Devanagari Shorts Captions:
 * - Centered vertically around y=70% (strictly within y: 66%-74% safe zone)
 * - Right margin >= 140px clear of YouTube Shorts action buttons
 * - 2-3 words per chunk with Noto Sans Devanagari 900, 6px black outer stroke,
 *   and zero matra clipping (lineHeight: 1.35 + generous vertical padding)
 */
export const FraudCaptions: React.FC<FraudCaptionsProps> = ({ captions }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const active = [...captions]
    .reverse()
    .find((c) => frame >= c.startFrame && frame <= c.endFrame);
  if (!active) return null;

  const rel = frame - active.startFrame;
  const instant = frame === 0;
  const pop = spring({
    frame: instant ? 12 : rel,
    fps,
    config: { damping: 14, stiffness: 280, mass: 0.55 },
  });
  const chunkScale = instant ? 1 : interpolate(pop, [0, 1], [0.93, 1]);
  const chunkOpacity = instant ? 1 : interpolate(rel, [0, 1], [0.85, 1], { extrapolateRight: "clamp" });

  return (
    <div
      style={{
        position: "absolute",
        top: "70%",
        left: 140,
        right: 140,
        transform: `translateY(-50%) scale(${chunkScale.toFixed(4)})`,
        opacity: chunkOpacity,
        display: "flex",
        flexWrap: "wrap",
        justifyContent: "center",
        alignItems: "center",
        gap: "6px 18px",
        paddingTop: 18,
        paddingBottom: 18,
        paddingLeft: 8,
        paddingRight: 8,
        overflow: "visible",
        pointerEvents: "none",
        zIndex: 75,
      }}
    >
      {active.words.map((w, idx) => {
        const isCurrent = frame >= w.startFrame && frame <= w.endFrame;
        const isSpoken = frame > w.endFrame;
        const wordScale = isCurrent ? 1.07 : 1.0;

        // Highlight words keep their signature semantic hue; normal active words pop pure white
        const color = w.highlightColor
          ? w.highlightColor
          : isCurrent
          ? "#FFFFFF"
          : isSpoken
          ? "#F8FAFC"
          : "rgba(255, 255, 255, 0.88)";

        const glowShadow = w.highlightColor
          ? `0 6px 18px rgba(0, 0, 0, 0.94), 0 0 22px ${w.highlightColor}66`
          : "0 6px 18px rgba(0, 0, 0, 0.94)";

        return (
          <span
            key={`${active.id}-${idx}`}
            style={{
              display: "inline-block",
              fontFamily: HINDI_CAPTION_FONT,
              fontWeight: 900,
              fontSize: 64,
              lineHeight: 1.35,
              paddingTop: 10,
              paddingBottom: 10,
              color,
              transform: `scale(${wordScale})`,
              transformOrigin: "center center",
              WebkitTextStroke: "12px #05070B",
              paintOrder: "stroke fill",
              filter: `drop-shadow(${glowShadow})`,
              whiteSpace: "nowrap",
            }}
          >
            {w.word}
          </span>
        );
      })}
    </div>
  );
};
