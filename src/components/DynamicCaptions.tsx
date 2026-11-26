import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { CaptionsConfig, CaptionWord } from "../types";
import { montserratFont } from "./paper/fonts";

export interface TimedCaptionPhrase {
  words: Array<{
    text: string;
    highlight?: boolean;
    color?: "gold" | "emerald" | "crimson";
    startFrame: number;
    endFrame: number;
  }>;
  startFrame: number;
  endFrame: number;
}

export interface DynamicCaptionsProps {
  text?: string;
  wordTimings?: CaptionWord[];
  phrases?: TimedCaptionPhrase[];
  captionsConfig: CaptionsConfig;
  /** Keep right 15% (162px) and bottom 22% (422px) clear for YouTube Shorts UI */
  safeZoneMode?: "shorts" | "paperShorts";
}

export const DynamicCaptions: React.FC<DynamicCaptionsProps> = ({
  text,
  wordTimings,
  phrases,
  captionsConfig,
  safeZoneMode = "shorts",
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  if (!captionsConfig.enabled) {
    return null;
  }

  // MODE A: Phrase-by-phrase exact synced captions (used by DoomMaskShort & precision edits)
  if (phrases && phrases.length > 0) {
    const activePhrase = phrases.find(
      (p) => frame >= p.startFrame && frame < p.endFrame
    );
    if (!activePhrase) return null;

    const popSpring = spring({
      frame: frame - activePhrase.startFrame,
      fps,
      config: { damping: 14, stiffness: 240, mass: 0.5 },
    });
    const phraseScale = interpolate(popSpring, [0, 1], [0.88, 1]);

    return (
      <div
        style={{
          position: "absolute",
          // 72% - 78% from top on 1080x1920 -> bottom ~440px, leaves bottom 22% (422px) clean
          top: "72%",
          left: 48,
          // Leaves right 15% (162px) completely clear for YouTube action buttons
          right: safeZoneMode === "paperShorts" ? 164 : 48,
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          zIndex: 60,
          pointerEvents: "none",
        }}
      >
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            justifyContent: "center",
            alignItems: "center",
            gap: "10px 18px",
            scale: phraseScale,
          }}
        >
          {activePhrase.words.map((w, idx) => {
            const isSpoken = frame >= w.startFrame && frame < w.endFrame;
            const highlightHex =
              w.color === "emerald"
                ? "#10B981"
                : w.color === "crimson"
                ? "#FB7185"
                : "#F59E0B";
            const wordColor = isSpoken || w.highlight ? highlightHex : "#FFFFFF";
            const wordScale = isSpoken ? 1.15 : 1.0;

            return (
              <span
                key={idx}
                style={{
                  fontFamily: montserratFont,
                  fontWeight: 900,
                  fontSize: captionsConfig.fontSize || 50,
                  lineHeight: 1.08,
                  color: wordColor,
                  scale: wordScale,
                  display: "inline-block",
                  textTransform: "uppercase",
                  letterSpacing: "0.025em",
                  WebkitTextStroke: "8px #0D0D10",
                  paintOrder: "stroke fill",
                  textShadow: isSpoken
                    ? `0 6px 20px rgba(0,0,0,1), 0 0 24px ${highlightHex}99`
                    : "0 6px 20px rgba(0,0,0,1), 0 2px 8px rgba(0,0,0,0.95)",
                }}
              >
                {w.text}
              </span>
            );
          })}
        </div>
      </div>
    );
  }

  // MODE B: Backward-compatible scene text / wordTimings mode
  const currentMs = (frame / fps) * 1000;
  const totalSceneMs = (durationInFrames / fps) * 1000;

  const words: CaptionWord[] = React.useMemo(() => {
    if (wordTimings && wordTimings.length > 0) {
      return wordTimings;
    }
    if (!text || text.trim().length === 0) {
      return [];
    }

    const tokens = text.trim().split(/\s+/);
    const msPerWord = totalSceneMs / Math.max(tokens.length, 1);

    return tokens.map((word, index) => ({
      text: word,
      startMs: index * msPerWord,
      endMs: (index + 1) * msPerWord,
    }));
  }, [wordTimings, text, totalSceneMs]);

  if (words.length === 0) {
    return null;
  }

  const chunkSize = 4;
  const activeWordIndex = words.findIndex(
    (w) => currentMs >= w.startMs && currentMs < w.endMs
  );

  const currentChunkIndex =
    activeWordIndex >= 0 ? Math.floor(activeWordIndex / chunkSize) : 0;
  const visibleWords = words.slice(
    currentChunkIndex * chunkSize,
    (currentChunkIndex + 1) * chunkSize
  );

  const bottomOffset = captionsConfig.safeZoneBottom ?? 440;
  const maxWidth = captionsConfig.maxWidth ?? 840;

  return (
    <div
      style={{
        position: "absolute",
        bottom: bottomOffset,
        left: 0,
        width: "100%",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        zIndex: 50,
        pointerEvents: "none",
        padding: "0 40px",
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: maxWidth,
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "center",
          alignItems: "center",
          gap: "12px 18px",
        }}
      >
        {visibleWords.map((word, idx) => {
          const isCurrent =
            currentMs >= word.startMs && currentMs < word.endMs;

          return (
            <span
              key={idx}
              style={{
                fontSize: captionsConfig.fontSize || 48,
                fontWeight: 900,
                color: isCurrent
                  ? captionsConfig.highlightColor || "#FF9F1C"
                  : captionsConfig.textColor || "#FFFFFF",
                scale: isCurrent ? 1.12 : 1.0,
                display: "inline-block",
                margin: "0 4px",
                textTransform: "uppercase",
                letterSpacing: "0.03em",
                fontFamily: montserratFont,
                WebkitTextStroke: "7px #000000",
                paintOrder: "stroke fill",
                textShadow: isCurrent
                  ? "0 0 35px rgba(255, 159, 28, 0.9), 0 5px 20px rgba(0,0,0,1)"
                  : "0 5px 20px rgba(0,0,0,1), 0 0 10px rgba(0,0,0,0.8)",
              }}
            >
              {word.text}
            </span>
          );
        })}
      </div>
    </div>
  );
};
