import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { DynamicCaptions, TimedCaptionPhrase } from "../../components/DynamicCaptions";
import { EditorialSceneShell } from "../../components/EditorialSceneShell";
import { antonFont, bebasFont } from "../../components/paper/fonts";
import { getEditorialTheme } from "../../styles/editorialThemes";
import {
  DEMONOIR_CAPTIONS_CONFIG,
  DEMONOIR_SCENE1_FRAMES,
  DEMONOIR_SCENE2_FRAMES,
  DEMONOIR_STYLE,
  DEMONOIR_TOTAL_FRAMES,
} from "./captionsConfig";

export const Scene3_VerdictLoop: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const theme = getEditorialTheme(DEMONOIR_STYLE);
  const splitIn = spring({ frame: frame - 8, fps, config: { damping: 14, stiffness: 180 } });

  const phrases: TimedCaptionPhrase[] = [
    {
      startFrame: 6,
      endFrame: Math.round(fps * 8.8),
      words: [
        { text: "WHICH SIDE", startFrame: 6, endFrame: Math.round(fps * 3.5) },
        { text: "ARE YOU ON?", highlight: true, color: "gold", startFrame: Math.round(fps * 3.5), endFrame: Math.round(fps * 6.2) },
        { text: "COMMENT BELOW", highlight: true, color: "crimson", startFrame: Math.round(fps * 6.2), endFrame: Math.round(fps * 8.8) },
      ],
    },
  ];

  return (
    <EditorialSceneShell
      styleId={DEMONOIR_STYLE}
      globalFrame={DEMONOIR_SCENE1_FRAMES + DEMONOIR_SCENE2_FRAMES + frame}
      totalFrames={DEMONOIR_TOTAL_FRAMES}
    >
      <div
        style={{
          position: "absolute",
          top: 260,
          bottom: 540,
          left: 48,
          right: 164,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 28,
          zIndex: 20,
        }}
      >
        <div style={{ fontFamily: antonFont, fontSize: 78, color: theme.textColor, textAlign: "center" }}>
          YOUR VERDICT?
        </div>
        <div style={{ display: "flex", gap: 18, width: "100%", scale: interpolate(splitIn, [0, 1], [0.85, 1]) }}>
          <div style={{ flex: 1, padding: "22px 16px", backgroundColor: theme.paperColor, borderTop: `8px solid ${theme.accentPrimary}`, textAlign: "center" }}>
            <div style={{ fontFamily: bebasFont, fontSize: 28, color: theme.accentPrimary }}>OPTION A</div>
            <div style={{ fontFamily: antonFont, fontSize: 44, color: "#0D0D10" }}>GENIUS MOVE</div>
          </div>
          <div style={{ flex: 1, padding: "22px 16px", backgroundColor: theme.paperColor, borderTop: `8px solid ${theme.accentSecondary}`, textAlign: "center" }}>
            <div style={{ fontFamily: bebasFont, fontSize: 28, color: theme.accentSecondary }}>OPTION B</div>
            <div style={{ fontFamily: antonFont, fontSize: 44, color: "#0D0D10" }}>BIG MISTAKE</div>
          </div>
        </div>
      </div>
      <DynamicCaptions phrases={phrases} captionsConfig={DEMONOIR_CAPTIONS_CONFIG} safeZoneMode="paperShorts" />
    </EditorialSceneShell>
  );
};
