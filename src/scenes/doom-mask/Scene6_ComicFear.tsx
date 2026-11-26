import React from "react";
import {
  Audio,
  interpolate,
  OffthreadVideo,
  Sequence,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { DynamicCaptions, TimedCaptionPhrase } from "../../components/DynamicCaptions";
import { antonFont, bebasFont } from "../../components/paper/fonts";
import { HalftoneFilter } from "../../components/paper/HalftoneFilter";
import { PaperCanvas } from "../../components/paper/PaperCanvas";
import { PaperStamp } from "../../components/paper/PaperStamp";
import { DoomMaskCutout } from "../../components/paper/PaperSvgs";
import { TornPaperCard } from "../../components/paper/TornPaperCard";
import { DOOM_CAPTIONS_CONFIG, DOOM_TOTAL_FRAMES, DOOM_TRAILER_SRC } from "./captionsConfig";

/**
 * Scene 6 (49.22s - 59.02s | 588 frames @ 60fps | globalOffset = 2953)
 * Reason 02: Comic Book Fear — Vintage comic panel layout with halftone shadow zoom
 */
export const Scene6_ComicFear: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const menacingZoom = interpolate(frame, [0, 588], [1.0, 1.24], {
    extrapolateRight: "clamp",
  });
  const eyePulse = 0.65 + Math.sin(frame * 0.14) * 0.35;

  const starburstSpring = spring({
    frame: frame - 350,
    fps,
    config: { damping: 12, stiffness: 200 },
  });

  const phrases: TimedCaptionPhrase[] = [
    {
      startFrame: 18,
      endFrame: 145,
      words: [
        { text: "REASON #2 —", startFrame: 18, endFrame: 70 },
        { text: "COMIC", highlight: true, color: "emerald", startFrame: 70, endFrame: 108 },
        { text: "FEAR!", highlight: true, color: "crimson", startFrame: 108, endFrame: 145 },
      ],
    },
    {
      startFrame: 145,
      endFrame: 355,
      words: [
        { text: "IN COMICS, DOOM", startFrame: 145, endFrame: 220 },
        { text: "ALMOST NEVER", highlight: true, color: "gold", startFrame: 220, endFrame: 295 },
        { text: "UNMASKS", startFrame: 295, endFrame: 355 },
      ],
    },
    {
      startFrame: 355,
      endFrame: 470,
      words: [
        { text: "AND THAT", startFrame: 355, endFrame: 400 },
        { text: "HIDDEN FACE", highlight: true, color: "emerald", startFrame: 400, endFrame: 470 },
      ],
    },
    {
      startFrame: 470,
      endFrame: 588,
      words: [
        { text: "MAKES HIM", startFrame: 470, endFrame: 520 },
        { text: "TERRIFYING!", highlight: true, color: "crimson", startFrame: 520, endFrame: 588 },
      ],
    },
  ];

  return (
    <PaperCanvas
      accentGlow="#10B981"
      globalFrame={2953 + frame}
      totalFrames={DOOM_TOTAL_FRAMES}
    >
      <Sequence from={0} durationInFrames={65} layout="none">
        <Audio src={staticFile("doom-mask/sfx-sub-boom.mp3")} volume={0.75} />
      </Sequence>
      <Sequence from={350} durationInFrames={35} layout="none">
        <Audio src={staticFile("sfx/whoosh.mp3")} volume={0.6} />
      </Sequence>

      <div
        style={{
          position: "absolute",
          top: 235,
          bottom: 540,
          left: 44,
          right: 164,
          display: "flex",
          flexDirection: "column",
          gap: 18,
          zIndex: 20,
        }}
      >
        {/* Top Corner Reason Badge */}
        <div style={{ alignSelf: "flex-start" }}>
          <PaperStamp
            text="REASON 02 — COMIC FEAR"
            delay={4}
            variant="tape"
            color="#10B981"
            fontSize={36}
            rotate={-1.5}
          />
        </div>

        {/* Comic Book Page Frame */}
        <div
          style={{
            position: "relative",
            flex: 1,
            backgroundColor: "#EFE6D5",
            padding: 18,
            border: "5px solid #0D0D10",
            boxShadow: "0 24px 40px rgba(0,0,0,0.9)",
            display: "flex",
            flexDirection: "column",
            gap: 16,
          }}
        >
          {/* PANEL 1: Menacing 2.5D Comic Zoom on Glowing-Eyed Shadow Doom */}
          <div
            style={{
              position: "relative",
              flex: 1.15,
              backgroundColor: "#0D0D10",
              border: "5px solid #0D0D10",
              overflow: "hidden",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            {/* Comic Radial Ink Speed Lines */}
            <div
              style={{
                position: "absolute",
                inset: -40,
                background:
                  "repeating-conic-gradient(from 0deg at 50% 45%, rgba(16,185,129,0.22) 0deg 3deg, transparent 3deg 12deg)",
                opacity: 0.75,
              }}
            />

            {/* Zooming Dark Doom Silhouette */}
            <div
              style={{
                scale: menacingZoom,
                filter: `drop-shadow(0 0 ${Math.round(28 * eyePulse)}px rgba(16,185,129,0.75))`,
                marginTop: 28,
              }}
            >
              <DoomMaskCutout size={440} glowingEyes withPaperHalo={false} />
            </div>

            <HalftoneFilter dotSize={2.0} spacing={8} opacity={0.3} tint="emerald" />

            {/* Yellow Comic Narration Caption Box */}
            <div
              style={{
                position: "absolute",
                top: 14,
                left: 14,
                backgroundColor: "#F59E0B",
                border: "3px solid #0D0D10",
                padding: "6px 16px",
                zIndex: 10,
                boxShadow: "4px 4px 0px #0D0D10",
              }}
            >
              <span
                style={{
                  fontFamily: bebasFont,
                  fontSize: 28,
                  color: "#0D0D10",
                  letterSpacing: "2px",
                }}
              >
                ISSUE #05 // LATVERIA ARCHIVE
              </span>
            </div>

            {/* Comic Starburst Callout ("FEAR THE UNKNOWN") */}
            {frame >= 350 && (
              <div
                style={{
                  position: "absolute",
                  bottom: 18,
                  right: 18,
                  backgroundColor: "#E11D48",
                  border: "4px solid #0D0D10",
                  padding: "8px 20px",
                  rotate: "-5deg",
                  scale: interpolate(starburstSpring, [0, 1], [0.4, 1]),
                  boxShadow: "5px 5px 0px #0D0D10",
                  zIndex: 12,
                }}
              >
                <span
                  style={{
                    fontFamily: antonFont,
                    fontSize: 34,
                    color: "#FFFFFF",
                    letterSpacing: "2px",
                  }}
                >
                  FEAR THE MASK!
                </span>
              </div>
            )}
          </div>

          {/* PANEL 2: Muted Live-Action Trailer Clip framed with comic ink border */}
          <div
            style={{
              position: "relative",
              flex: 0.9,
              border: "5px solid #0D0D10",
              overflow: "hidden",
              backgroundColor: "#0D0D10",
            }}
          >
            <TornPaperCard
              width={800}
              height={340}
              rotate={0}
              seed={66}
              borderThickness={0}
              tapeCorners={[]}
              halftone
              halftoneTint="emerald"
              wiggle={false}
              style={{ width: "100%", height: "100%" }}
            >
              <OffthreadVideo
                src={staticFile(DOOM_TRAILER_SRC)}
                trimBefore={Math.round(85.2 * fps)}
                playbackRate={0.28}
                muted={true}
                volume={0}
                style={{
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                  filter: "contrast(1.3) brightness(1.0)",
                }}
              />
            </TornPaperCard>
          </div>
        </div>
      </div>

      <DynamicCaptions
        phrases={phrases}
        captionsConfig={DOOM_CAPTIONS_CONFIG}
        safeZoneMode="paperShorts"
      />
    </PaperCanvas>
  );
};
