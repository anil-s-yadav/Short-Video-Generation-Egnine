import React from "react";
import {
  Audio,
  interpolate,
  OffthreadVideo,
  Sequence,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { DynamicCaptions, TimedCaptionPhrase } from "../../components/DynamicCaptions";
import { PaperCanvas } from "../../components/paper/PaperCanvas";
import { getImpactShake, PaperStamp } from "../../components/paper/PaperStamp";
import { NewspaperClipping } from "../../components/paper/PaperSvgs";
import { TornPaperCard } from "../../components/paper/TornPaperCard";
import { DOOM_CAPTIONS_CONFIG, DOOM_TOTAL_FRAMES, DOOM_TRAILER_SRC } from "./captionsConfig";

/**
 * Scene 3 (20.05s - 31.27s | 673 frames @ 60fps | globalOffset = 1203)
 * Masked Doctor Doom close-up with emerald glow + tilted vintage EMPIRE REPORT newspaper clipping
 * with animated yellow highlighter sweep on "MASK THE WHOLE TIME".
 */
export const Scene3_MaskNeverRemoved: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Whip-pan entry (0-18f)
  const whipX = interpolate(frame, [0, 18], [520, 0], { extrapolateRight: "clamp" });
  const shake = getImpactShake(frame, 130, 11);

  const doomZoom = interpolate(frame, [0, 673], [1.05, 1.24], {
    extrapolateRight: "clamp",
  });

  const phrases: TimedCaptionPhrase[] = [
    {
      startFrame: 15,
      endFrame: 135,
      words: [
        { text: "BUT DR. DOOM", startFrame: 15, endFrame: 70 },
        { text: "NEVER TOOK OFF", highlight: true, color: "crimson", startFrame: 70, endFrame: 135 },
      ],
    },
    {
      startFrame: 135,
      endFrame: 255,
      words: [
        { text: "HIS METAL", startFrame: 135, endFrame: 195 },
        { text: "MASK ONCE!", highlight: true, color: "emerald", startFrame: 195, endFrame: 255 },
      ],
    },
    {
      startFrame: 255,
      endFrame: 445,
      words: [
        { text: "PLUS CHRIS EVANS", highlight: true, color: "gold", startFrame: 255, endFrame: 350 },
        { text: "JUST REVEALED...", startFrame: 350, endFrame: 445 },
      ],
    },
    {
      startFrame: 445,
      endFrame: 673,
      words: [
        { text: "RDJ WEARS THE", startFrame: 445, endFrame: 530 },
        { text: "MASK THE", highlight: true, color: "gold", startFrame: 530, endFrame: 600 },
        { text: "WHOLE MOVIE!", highlight: true, color: "emerald", startFrame: 600, endFrame: 673 },
      ],
    },
  ];

  return (
    <PaperCanvas
      accentGlow="#10B981"
      globalFrame={1203 + frame}
      totalFrames={DOOM_TOTAL_FRAMES}
    >
      <Sequence from={0} durationInFrames={35} layout="none">
        <Audio src={staticFile("sfx/whoosh.mp3")} volume={0.65} />
      </Sequence>
      <Sequence from={125} durationInFrames={30} layout="none">
        <Audio src={staticFile("sfx/stamp.mp3")} volume={0.75} />
      </Sequence>
      <Sequence from={265} durationInFrames={65} layout="none">
        <Audio src={staticFile("sfx/paper-rip-fast.mp3")} volume={0.75} />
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
          alignItems: "center",
          justifyContent: "space-between",
          translate: `${whipX + shake.x}px ${shake.y}px`,
          zIndex: 20,
        }}
      >
        {/* Top Stage: Zoomed TornPaperCard of Masked Doom Eyes Close-Up */}
        <div style={{ position: "relative", marginTop: 12 }}>
          <TornPaperCard
            width={810}
            height={440}
            rotate={-1.8}
            seed={33}
            halftone
            halftoneTint="emerald"
            tapeCorners={["topLeft", "topRight"]}
            enterDelay={4}
            enterFrom="right"
            style={{
              filter: "drop-shadow(0 0 28px rgba(16,185,129,0.45)) drop-shadow(0 20px 28px rgba(0,0,0,0.9))",
            }}
          >
            <OffthreadVideo
              src={staticFile(DOOM_TRAILER_SRC)}
              trimBefore={Math.round(100.6 * fps)}
              playbackRate={0.18}
              muted={true}
              volume={0}
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                scale: doomZoom,
                filter: "contrast(1.25) brightness(1.02)",
              }}
            />
          </TornPaperCard>

          {/* NEVER REMOVED Crimson Rubber Stamp */}
          <div style={{ position: "absolute", bottom: -26, right: 20, zIndex: 35 }}>
            <PaperStamp
              text="NEVER REMOVED"
              delay={125}
              color="#E11D48"
              fontSize={44}
              rotate={-8}
            />
          </div>
        </div>

        {/* Bottom Stage: Tilted Vintage Newspaper Breaking News Clipping */}
        <div style={{ marginTop: 28 }}>
          <NewspaperClipping delay={268} highlightDelay={435} />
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
