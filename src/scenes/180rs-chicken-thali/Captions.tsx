import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { HINDI_FONT_FAMILY } from "./fonts";
import { CAPTION_PHRASES } from "./timeline";

const GOLD_WORDS = new Set(["₹380", "₹180", "3", "सीक्रेट", "फिक्स", "₹15", "25%", "₹25", "₹6", "अनलिमिटेड"]);
const GREEN_WORDS = new Set(["₹19", "₹80", "मुनाफा"]);

const getTokenHighlight = (token: string): "gold" | "green" | null => {
  const clean = token.replace(/[,!?.।…]+$/g, "");
  if (GREEN_WORDS.has(clean)) return "green";
  if (GOLD_WORDS.has(clean)) return "gold";
  return null;
};

/**
 * Dynamic Hindi Captions in the lower-middle safe zone (bottom: 430px, left >= 48px, right >= 150px).
 * Renders tight 2-4 word Devanagari phrases synced strictly to voiceover.wav.
 */
export const Captions: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Keep active phrase visible briefly across micro-pauses up to next phrase start (max 10 frames bridge)
  let activeIdx = -1;
  for (let i = 0; i < CAPTION_PHRASES.length; i++) {
    const p = CAPTION_PHRASES[i];
    const nextStart =
      i + 1 < CAPTION_PHRASES.length ? CAPTION_PHRASES[i + 1].startFrame : p.endFrame + 6;
    const holdEnd = Math.min(nextStart, p.endFrame + 10);
    if (frame >= p.startFrame && frame < holdEnd) {
      activeIdx = i;
      break;
    }
  }

  if (activeIdx === -1) return null;
  const phrase = CAPTION_PHRASES[activeIdx];
  const rel = frame - phrase.startFrame;

  const pop = spring({
    frame: rel,
    fps,
    config: { damping: 14, stiffness: 220 },
  });
  const baseScale = interpolate(pop, [0, 1], [0.88, 1]);
  const tokens = phrase.text.split(/\s+/).filter(Boolean);

  return (
    <div
      style={{
        position: "absolute",
        bottom: 430,
        left: 48,
        right: 150,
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
          columnGap: 14,
          rowGap: 4,
          padding: "8px 16px",
          transform: `scale(${baseScale})`,
        }}
      >
        {tokens.map((tok, ti) => {
          const highlight = getTokenHighlight(tok);
          const color =
            highlight === "green"
              ? "#22C55E"
              : highlight === "gold"
              ? "#FACC15"
              : "#FFFFFF";
          const tokScale = highlight
            ? interpolate(pop, [0, 0.5, 1], [1.0, 1.12, 1.08])
            : 1;

          return (
            <span
              key={`${phrase.id}-${ti}`}
              style={{
                display: "inline-block",
                fontFamily: HINDI_FONT_FAMILY,
                fontWeight: 900,
                fontSize: 46,
                lineHeight: 1.35,
                padding: "4px 4px",
                color,
                WebkitTextStroke: "10px #060A12",
                paintOrder: "stroke fill",
                textShadow:
                  highlight === "green"
                    ? "0 6px 20px rgba(0,0,0,0.95), 0 0 18px rgba(34, 197, 94, 0.55)"
                    : highlight === "gold"
                    ? "0 6px 20px rgba(0,0,0,0.95), 0 0 18px rgba(250, 204, 21, 0.5)"
                    : "0 6px 20px rgba(0,0,0,0.95)",
                transform: `scale(${tokScale})`,
              }}
            >
              {tok}
            </span>
          );
        })}
      </div>
    </div>
  );
};
