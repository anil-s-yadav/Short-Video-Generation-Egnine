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
import { PaperCanvas } from "../../components/paper/PaperCanvas";
import { PaperStamp } from "../../components/paper/PaperStamp";
import { TornPaperCard } from "../../components/paper/TornPaperCard";
import { DOOM_CAPTIONS_CONFIG, DOOM_TOTAL_FRAMES, DOOM_TRAILER_SRC } from "./captionsConfig";

/**
 * Scene 2 (9.00s - 20.05s | 663 frames @ 60fps | globalOffset = 540)
 * Part A (0-365f): 563M+ VIEWS odometer + IN 24 HOURS tape badge + Doom action trailer clip
 * Part B (365-663f): Staggered 4-polaroid collage of Steve Rogers, Thor, Fantastic 4, X-Men
 */
export const Scene2_TrailerViewsCollage: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const isCollagePhase = frame >= 365;
  const viewsProg = interpolate(frame, [20, 210], [10, 563], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const viewsCount = Math.round(viewsProg);

  const counterSpring = spring({
    frame: frame - 15,
    fps,
    config: { damping: 14, stiffness: 180 },
  });

  const phrases: TimedCaptionPhrase[] = [
    {
      startFrame: 18,
      endFrame: 190,
      words: [
        { text: "AVENGERS", startFrame: 18, endFrame: 65 },
        { text: "DOOMSDAY", highlight: true, color: "emerald", startFrame: 65, endFrame: 130 },
        { text: "TRAILER", startFrame: 130, endFrame: 190 },
      ],
    },
    {
      startFrame: 190,
      endFrame: 365,
      words: [
        { text: "CROSSED", startFrame: 190, endFrame: 230 },
        { text: "563M+ VIEWS", highlight: true, color: "gold", startFrame: 230, endFrame: 300 },
        { text: "IN 24 HOURS", startFrame: 300, endFrame: 365 },
      ],
    },
    {
      startFrame: 365,
      endFrame: 460,
      words: [
        { text: "STEVE", highlight: true, color: "gold", startFrame: 365, endFrame: 415 },
        { text: "ROGERS,", startFrame: 415, endFrame: 460 },
      ],
    },
    {
      startFrame: 460,
      endFrame: 505,
      words: [{ text: "THOR,", highlight: true, color: "emerald", startFrame: 460, endFrame: 505 }],
    },
    {
      startFrame: 505,
      endFrame: 568,
      words: [
        { text: "FANTASTIC", highlight: true, color: "gold", startFrame: 505, endFrame: 540 },
        { text: "FOUR", highlight: true, color: "gold", startFrame: 540, endFrame: 568 },
      ],
    },
    {
      startFrame: 568,
      endFrame: 663,
      words: [
        { text: "AND X-MEN —", highlight: true, color: "crimson", startFrame: 568, endFrame: 615 },
        { text: "EVERYONE APPEARED", startFrame: 615, endFrame: 663 },
      ],
    },
  ];

  return (
    <PaperCanvas
      accentGlow={isCollagePhase ? "#F59E0B" : "#10B981"}
      globalFrame={540 + frame}
      totalFrames={DOOM_TOTAL_FRAMES}
    >
      {/* Sound Effects */}
      <Sequence from={8} durationInFrames={35} layout="none">
        <Audio src={staticFile("sfx/whoosh.mp3")} volume={0.6} />
      </Sequence>
      <Sequence from={210} durationInFrames={30} layout="none">
        <Audio src={staticFile("sfx/stamp.mp3")} volume={0.75} />
      </Sequence>
      {/* Polaroid Shutter Snaps matched to hero mentions */}
      <Sequence from={372} durationInFrames={20} layout="none">
        <Audio src={staticFile("doom-mask/sfx-shutter.mp3")} volume={0.85} />
      </Sequence>
      <Sequence from={460} durationInFrames={20} layout="none">
        <Audio src={staticFile("doom-mask/sfx-shutter.mp3")} volume={0.85} />
      </Sequence>
      <Sequence from={505} durationInFrames={20} layout="none">
        <Audio src={staticFile("doom-mask/sfx-shutter.mp3")} volume={0.85} />
      </Sequence>
      <Sequence from={568} durationInFrames={20} layout="none">
        <Audio src={staticFile("doom-mask/sfx-shutter.mp3")} volume={0.85} />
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
          zIndex: 20,
        }}
      >
        {/* PART A: 563M+ VIEWS Odometer + Trailer Action Card */}
        {!isCollagePhase && (
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              width: "100%",
              height: "100%",
              gap: 36,
            }}
          >
            {/* Odometer Paper Card */}
            <div
              style={{
                backgroundColor: "#EFE6D5",
                border: "5px solid #0D0D10",
                padding: "20px 44px",
                rotate: "-1.5deg",
                scale: interpolate(counterSpring, [0, 1], [0.7, 1]),
                boxShadow: "0 20px 35px rgba(0,0,0,0.88)",
                textAlign: "center",
              }}
            >
              <div
                style={{
                  fontFamily: bebasFont,
                  fontSize: 34,
                  letterSpacing: "4px",
                  color: "#E11D48",
                }}
              >
                RECORD-SHATTERING TRAILER
              </div>
              <div
                style={{
                  fontFamily: antonFont,
                  fontSize: 112,
                  lineHeight: 0.95,
                  color: "#0D0D10",
                  letterSpacing: "2px",
                }}
              >
                {viewsCount}M+ VIEWS
              </div>
            </div>

            {/* Tilted TornPaperCard playing Doom energy action */}
            <TornPaperCard
              width={790}
              height={420}
              rotate={1.8}
              seed={22}
              tapeCorners={["topLeft", "topRight"]}
              enterDelay={25}
              enterFrom="bottom"
            >
              <OffthreadVideo
                src={staticFile(DOOM_TRAILER_SRC)}
                trimBefore={Math.round(132.0 * fps)}
                playbackRate={0.45}
                muted={true}
                volume={0}
                style={{ width: "100%", height: "100%", objectFit: "cover" }}
              />
            </TornPaperCard>

            {/* Taped sub-badge */}
            <PaperStamp
              text="IN 24 HOURS"
              delay={195}
              variant="tape"
              color="#0D0D10"
              fontSize={52}
              rotate={-3}
            />
          </div>
        )}

        {/* PART B: 4-Panel Torn Paper Polaroid Collage (Steve, Thor, F4, X-Men) */}
        {isCollagePhase && (
          <div
            style={{
              position: "relative",
              width: "100%",
              height: "100%",
            }}
          >
            {/* 1. Steve Rogers (Top-Left) */}
            <div style={{ position: "absolute", top: 10, left: 0, zIndex: 10 }}>
              <TornPaperCard
                width={390}
                height={330}
                rotate={-4}
                seed={201}
                showPin
                pinColor="#E11D48"
                tapeCorners={["bottomRight"]}
                label="STEVE ROGERS"
                enterDelay={372}
                enterFrom="left"
              >
                <OffthreadVideo
                  src={staticFile(DOOM_TRAILER_SRC)}
                  trimBefore={Math.round(45.8 * fps)}
                  playbackRate={0.3}
                  muted={true}
                  volume={0}
                  style={{ width: "100%", height: "100%", objectFit: "cover" }}
                />
              </TornPaperCard>
            </div>

            {/* 2. Thor (Top-Right) */}
            <div style={{ position: "absolute", top: 65, right: 0, zIndex: 12 }}>
              <TornPaperCard
                width={390}
                height={330}
                rotate={3.5}
                seed={202}
                showPin
                pinColor="#10B981"
                tapeCorners={["bottomLeft"]}
                label="THOR"
                enterDelay={460}
                enterFrom="right"
              >
                <OffthreadVideo
                  src={staticFile(DOOM_TRAILER_SRC)}
                  trimBefore={Math.round(134.0 * fps)}
                  playbackRate={0.22}
                  muted={true}
                  volume={0}
                  style={{ width: "100%", height: "100%", objectFit: "cover" }}
                />
              </TornPaperCard>
            </div>

            {/* 3. Fantastic Four (Bottom-Left) */}
            <div style={{ position: "absolute", top: 455, left: 8, zIndex: 14 }}>
              <TornPaperCard
                width={390}
                height={330}
                rotate={2.8}
                seed={203}
                showPin
                pinColor="#F59E0B"
                tapeCorners={["topLeft"]}
                label="FANTASTIC 4"
                enterDelay={505}
                enterFrom="left"
              >
                <OffthreadVideo
                  src={staticFile(DOOM_TRAILER_SRC)}
                  trimBefore={Math.round(43.2 * fps)}
                  playbackRate={0.4}
                  muted={true}
                  volume={0}
                  style={{ width: "100%", height: "100%", objectFit: "cover" }}
                />
              </TornPaperCard>
            </div>

            {/* 4. X-Men / Cyclops (Bottom-Right) */}
            <div style={{ position: "absolute", top: 510, right: 4, zIndex: 16 }}>
              <TornPaperCard
                width={390}
                height={330}
                rotate={-3.5}
                seed={204}
                showPin
                pinColor="#E11D48"
                tapeCorners={["topRight"]}
                label="X-MEN"
                enterDelay={568}
                enterFrom="right"
              >
                <OffthreadVideo
                  src={staticFile(DOOM_TRAILER_SRC)}
                  trimBefore={Math.round(115.0 * fps)}
                  playbackRate={0.28}
                  muted={true}
                  volume={0}
                  style={{ width: "100%", height: "100%", objectFit: "cover" }}
                />
              </TornPaperCard>
            </div>
          </div>
        )}
      </div>

      <DynamicCaptions
        phrases={phrases}
        captionsConfig={DOOM_CAPTIONS_CONFIG}
        safeZoneMode="paperShorts"
      />
    </PaperCanvas>
  );
};
