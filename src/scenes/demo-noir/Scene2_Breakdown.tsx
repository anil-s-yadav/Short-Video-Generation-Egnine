import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { DynamicCaptions, TimedCaptionPhrase } from "../../components/DynamicCaptions";
import { EditorialSceneShell } from "../../components/EditorialSceneShell";
import { antonFont, bebasFont, montserratFont } from "../../components/paper/fonts";
import { getEditorialTheme } from "../../styles/editorialThemes";
import {
  DEMONOIR_CAPTIONS_CONFIG,
  DEMONOIR_SCENE1_FRAMES,
  DEMONOIR_STYLE,
  DEMONOIR_TOTAL_FRAMES,
} from "./captionsConfig";

export const Scene2_Breakdown: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const theme = getEditorialTheme(DEMONOIR_STYLE);
  const cardIn = spring({ frame: frame - 4, fps, config: { damping: 14, stiffness: 180 } });

  const phrases: TimedCaptionPhrase[] = [
    {
      startFrame: 6,
      endFrame: Math.round(fps * 6),
      words: [
        { text: "HERE IS", startFrame: 6, endFrame: Math.round(fps * 2.5) },
        { text: "WHAT ACTUALLY HAPPENED", highlight: true, color: "emerald", startFrame: Math.round(fps * 2.5), endFrame: Math.round(fps * 6) },
      ],
    },
    {
      startFrame: Math.round(fps * 6),
      endFrame: Math.round(fps * 11.8),
      words: [
        { text: "EVERY DETAIL", highlight: true, color: "gold", startFrame: Math.round(fps * 6), endFrame: Math.round(fps * 9) },
        { text: "WAS PLANNED", startFrame: Math.round(fps * 9), endFrame: Math.round(fps * 11.8) },
      ],
    },
  ];

  return (
    <EditorialSceneShell
      styleId={DEMONOIR_STYLE}
      accentColor={theme.accentSecondary}
      globalFrame={DEMONOIR_SCENE1_FRAMES + frame}
      totalFrames={DEMONOIR_TOTAL_FRAMES}
    >
      <div
        style={{
          position: "absolute",
          top: 250,
          bottom: 540,
          left: 48,
          right: 164,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 32,
          zIndex: 20,
        }}
      >
        <div style={{ fontFamily: bebasFont, fontSize: 38, letterSpacing: "5px", color: theme.highlightColor }}>
          THE REAL REASON
        </div>
        <div
          style={{
            width: "100%",
            padding: "36px 34px",
            backgroundColor: theme.paperColor,
            border: "5px solid #0D0D10",
            rotate: "1.4deg",
            scale: interpolate(cardIn, [0, 1], [0.85, 1]),
            boxShadow: "0 24px 40px rgba(0,0,0,0.88)",
          }}
        >
          <div style={{ fontFamily: antonFont, fontSize: 58, lineHeight: 1.05, color: "#0D0D10" }}>
            REPLACE THIS WITH YOUR B-ROLL CLIP OR QUOTE
          </div>
          <div
            style={{
              fontFamily: montserratFont,
              fontWeight: 800,
              fontSize: 24,
              color: theme.accentSecondary,
              marginTop: 14,
              letterSpacing: "2px",
            }}
          >
            STYLE: {DEMONOIR_STYLE.toUpperCase()}
          </div>
        </div>
      </div>
      <DynamicCaptions phrases={phrases} captionsConfig={DEMONOIR_CAPTIONS_CONFIG} safeZoneMode="paperShorts" />
    </EditorialSceneShell>
  );
};
