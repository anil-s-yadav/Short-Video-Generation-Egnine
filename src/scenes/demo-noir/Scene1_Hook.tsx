import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { DynamicCaptions, TimedCaptionPhrase } from "../../components/DynamicCaptions";
import { EditorialSceneShell } from "../../components/EditorialSceneShell";
import { HookPunchOverlay } from "../../components/RetentionPolish";
import { antonFont, bebasFont } from "../../components/paper/fonts";
import { getEditorialTheme } from "../../styles/editorialThemes";
import { DEMONOIR_CAPTIONS_CONFIG, DEMONOIR_STYLE, DEMONOIR_TOTAL_FRAMES } from "./captionsConfig";

export const Scene1_Hook: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const theme = getEditorialTheme(DEMONOIR_STYLE);

  const slam = spring({ frame, fps, config: { damping: 12, stiffness: 220 } });
  const sweepWidth = interpolate(frame, [10, 28], [0, 100], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const phrases: TimedCaptionPhrase[] = [
    {
      startFrame: 6,
      endFrame: Math.round(fps * 4.5),
      words: [
        { text: "DEMO", highlight: true, color: "gold", startFrame: 6, endFrame: Math.round(fps * 1.8) },
        { text: "NOTICED THIS SECRET", startFrame: Math.round(fps * 1.8), endFrame: Math.round(fps * 4.5) },
      ],
    },
    {
      startFrame: Math.round(fps * 4.5),
      endFrame: Math.round(fps * 8.8),
      words: [
        { text: "UNTIL", startFrame: Math.round(fps * 4.5), endFrame: Math.round(fps * 6.0) },
        { text: "WE CHECKED CLOSELY", highlight: true, color: "crimson", startFrame: Math.round(fps * 6.0), endFrame: Math.round(fps * 8.8) },
      ],
    },
  ];

  return (
    <HookPunchOverlay hookText="WAIT FOR THIS" accentColor={theme.highlightColor}>
      <EditorialSceneShell styleId={DEMONOIR_STYLE} globalFrame={frame} totalFrames={DEMONOIR_TOTAL_FRAMES}>
        <div
          style={{
            position: "absolute",
            top: 250,
            bottom: 540,
            left: 52,
            right: 164,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: 28,
            zIndex: 20,
          }}
        >
          <div
            style={{
              fontFamily: bebasFont,
              fontSize: 36,
              letterSpacing: "6px",
              color: theme.accentSecondary,
              textTransform: "uppercase",
            }}
          >
            CASE FILE // 01
          </div>
          <div
            style={{
              fontFamily: antonFont,
              fontSize: 108,
              lineHeight: 0.96,
              color: theme.textColor,
              textAlign: "center",
              textTransform: "uppercase",
              scale: interpolate(slam, [0, 1], [1.18, 1]),
              textShadow: "0 12px 28px rgba(0,0,0,0.9)",
            }}
          >
            DEMO TOPIC
          </div>
          {/* Editorial highlighter streak (no rounded UI box) */}
          <div
            style={{
              position: "relative",
              padding: "10px 30px",
              backgroundColor: theme.paperColor,
              borderLeft: `10px solid ${theme.accentPrimary}`,
              rotate: "-2deg",
              boxShadow: "0 18px 34px rgba(0,0,0,0.85)",
            }}
          >
            <div
              style={{
                position: "absolute",
                inset: 0,
                width: `${sweepWidth}%`,
                backgroundColor: `${theme.highlightColor}40`,
              }}
            />
            <span
              style={{
                position: "relative",
                fontFamily: antonFont,
                fontSize: 48,
                letterSpacing: "3px",
                color: "#0D0D10",
                textTransform: "uppercase",
              }}
            >
              THE HIDDEN TRUTH
            </span>
          </div>
        </div>
        <DynamicCaptions phrases={phrases} captionsConfig={DEMONOIR_CAPTIONS_CONFIG} safeZoneMode="paperShorts" />
      </EditorialSceneShell>
    </HookPunchOverlay>
  );
};
