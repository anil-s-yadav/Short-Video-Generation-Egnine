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
import { getImpactShake, PaperStamp } from "../../components/paper/PaperStamp";
import { CinemaTicketCutout, PadlockCutout } from "../../components/paper/PaperSvgs";
import { TornPaperCard } from "../../components/paper/TornPaperCard";
import { DOOM_CAPTIONS_CONFIG, DOOM_TOTAL_FRAMES, DOOM_TRAILER_SRC } from "./captionsConfig";

/**
 * Scene 7 (59.02s - 74.93s | 955 frames @ 60fps | globalOffset = 3541)
 * Reason 03: Scarcity Marketing — "FREE IN TRAILER" polaroids -> Glowing "?" locked shut
 * by heavy steel Padlock slamming over stacked HOUSEFULL cinema tickets.
 */
export const Scene7_ScarcityMarketing: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const isFreePhase = frame < 410;
  const lockSlamFrame = 635;
  const ticketSurgeFrame = 795;

  const lockSpring = spring({
    frame: frame - lockSlamFrame,
    fps,
    config: { damping: 10, stiffness: 260, mass: 0.7 },
  });
  const lockSnapProg = frame >= lockSlamFrame + 16
    ? interpolate(frame, [lockSlamFrame + 16, lockSlamFrame + 26], [0, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })
    : 0;

  const pulseScale = interpolate(
    frame,
    [lockSlamFrame + 18, lockSlamFrame + 55],
    [0.5, 2.5],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const pulseOpacity = interpolate(
    frame,
    [lockSlamFrame + 18, lockSlamFrame + 55],
    [0.9, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  const ticketsEnter = spring({
    frame: frame - 425,
    fps,
    config: { damping: 13, stiffness: 165 },
  });
  const ticketsSurge = frame >= ticketSurgeFrame
    ? spring({
        frame: frame - ticketSurgeFrame,
        fps,
        config: { damping: 11, stiffness: 190 },
      })
    : 0;

  const shake = getImpactShake(frame, lockSlamFrame, 18);

  const phrases: TimedCaptionPhrase[] = [
    {
      startFrame: 15,
      endFrame: 175,
      words: [
        { text: "REASON #3 —", startFrame: 15, endFrame: 85 },
        { text: "SCARCITY", highlight: true, color: "gold", startFrame: 85, endFrame: 130 },
        { text: "MARKETING!", highlight: true, color: "gold", startFrame: 130, endFrame: 175 },
      ],
    },
    {
      startFrame: 175,
      endFrame: 395,
      words: [
        { text: "MARVEL SHOWED", startFrame: 175, endFrame: 265 },
        { text: "EVERY HERO", startFrame: 265, endFrame: 335 },
        { text: "FOR FREE!", highlight: true, color: "emerald", startFrame: 335, endFrame: 395 },
      ],
    },
    {
      startFrame: 395,
      endFrame: 605,
      words: [
        { text: "BUT THE ONE FACE", startFrame: 395, endFrame: 500 },
        { text: "EVERYONE WANTS...", highlight: true, color: "gold", startFrame: 500, endFrame: 605 },
      ],
    },
    {
      startFrame: 605,
      endFrame: 795,
      words: [
        { text: "LOCKED BEHIND", highlight: true, color: "crimson", startFrame: 605, endFrame: 710 },
        { text: "AN IRON MASK!", highlight: true, color: "crimson", startFrame: 710, endFrame: 795 },
      ],
    },
    {
      startFrame: 795,
      endFrame: 955,
      words: [
        { text: "SO DAY-ONE", startFrame: 795, endFrame: 870 },
        { text: "THEATERS OPEN", startFrame: 870, endFrame: 910 },
        { text: "HOUSEFULL!", highlight: true, color: "gold", startFrame: 910, endFrame: 955 },
      ],
    },
  ];

  return (
    <PaperCanvas
      accentGlow={frame >= lockSlamFrame ? "#F59E0B" : "#10B981"}
      globalFrame={3541 + frame}
      totalFrames={DOOM_TOTAL_FRAMES}
    >
      <Sequence from={180} durationInFrames={20} layout="none">
        <Audio src={staticFile("doom-mask/sfx-shutter.mp3")} volume={0.75} />
      </Sequence>
      <Sequence from={260} durationInFrames={30} layout="none">
        <Audio src={staticFile("sfx/stamp.mp3")} volume={0.75} />
      </Sequence>
      <Sequence from={420} durationInFrames={35} layout="none">
        <Audio src={staticFile("sfx/whoosh.mp3")} volume={0.65} />
      </Sequence>
      <Sequence from={lockSlamFrame} durationInFrames={50} layout="none">
        <Audio src={staticFile("doom-mask/sfx-lock-clank.mp3")} volume={0.9} />
      </Sequence>
      <Sequence from={ticketSurgeFrame} durationInFrames={45} layout="none">
        <Audio src={staticFile("sfx/paper-rip-fast.mp3")} volume={0.7} />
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
          translate: `${shake.x}px ${shake.y}px`,
          zIndex: 20,
        }}
      >
        {/* Top Corner Reason Badge */}
        <div style={{ alignSelf: "flex-start", zIndex: 35 }}>
          <PaperStamp
            text="REASON 03 — SCARCITY MARKETING"
            delay={4}
            variant="tape"
            color="#F59E0B"
            fontSize={34}
            rotate={-1.5}
          />
        </div>

        {/* PART A: FREE IN TRAILER Hero Polaroid Flashes */}
        {isFreePhase && (
          <div
            style={{
              position: "relative",
              flex: 1,
              width: "100%",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              opacity: interpolate(frame, [380, 410], [1, 0], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              }),
            }}
          >
            <div style={{ position: "absolute", top: 65, left: 10 }}>
              <TornPaperCard
                width={420}
                height={330}
                rotate={-4}
                seed={71}
                showPin
                label="FANTASTIC FOUR"
                enterDelay={165}
                enterFrom="left"
                style={{ filter: "brightness(0.9) drop-shadow(0 18px 24px rgba(0,0,0,0.85))" }}
              >
                <OffthreadVideo
                  src={staticFile(DOOM_TRAILER_SRC)}
                  trimBefore={Math.round(43.2 * fps)}
                  playbackRate={0.65}
                  muted={true}
                  volume={0}
                  style={{ width: "100%", height: "100%", objectFit: "cover" }}
                />
              </TornPaperCard>
            </div>

            <div style={{ position: "absolute", bottom: 70, right: 10 }}>
              <TornPaperCard
                width={420}
                height={330}
                rotate={4}
                seed={72}
                showPin
                pinColor="#10B981"
                label="THOR + STEVE"
                enterDelay={225}
                enterFrom="right"
                style={{ filter: "brightness(0.9) drop-shadow(0 18px 24px rgba(0,0,0,0.85))" }}
              >
                <OffthreadVideo
                  src={staticFile(DOOM_TRAILER_SRC)}
                  trimBefore={Math.round(175.6 * fps)}
                  playbackRate={0.65}
                  muted={true}
                  volume={0}
                  style={{ width: "100%", height: "100%", objectFit: "cover" }}
                />
              </TornPaperCard>
            </div>

            <div style={{ zIndex: 35 }}>
              <PaperStamp
                text="FREE IN TRAILER"
                delay={260}
                color="#10B981"
                fontSize={58}
                rotate={-6}
              />
            </div>
          </div>
        )}

        {/* PART B: Cinema Tickets Stack + Glowing "?" Silhouette Locked by Padlock */}
        {!isFreePhase && (
          <div
            style={{
              position: "relative",
              flex: 1,
              width: "100%",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "space-between",
              paddingTop: 28,
            }}
          >
            {/* Glowing Mystery Face Question Mark Silhouette */}
            <div
              style={{
                position: "relative",
                width: 340,
                height: 360,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              {/* Torn Shadow Cutout Card with "?" */}
              <div
                style={{
                  width: 300,
                  height: 340,
                  backgroundColor: "#EFE6D5",
                  clipPath:
                    "polygon(2% 1%, 30% 0%, 62% 2%, 98% 0%, 100% 35%, 98% 68%, 100% 99%, 70% 97%, 35% 100%, 0% 98%, 2% 52%)",
                  padding: 12,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  boxShadow: "0 0 40px rgba(245,158,11,0.5), 0 22px 35px rgba(0,0,0,0.9)",
                }}
              >
                <div
                  style={{
                    width: "100%",
                    height: "100%",
                    backgroundColor: "#0D0D10",
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <span
                    style={{
                      fontFamily: antonFont,
                      fontSize: 190,
                      lineHeight: 0.9,
                      color: "#F59E0B",
                      textShadow: "0 0 30px rgba(245,158,11,0.8)",
                    }}
                  >
                    ?
                  </span>
                  <span
                    style={{
                      fontFamily: bebasFont,
                      fontSize: 32,
                      color: "#EFE6D5",
                      letterSpacing: "3px",
                    }}
                  >
                    THE HIDDEN FACE
                  </span>
                </div>
              </div>

              {/* Shockwave Ring on Padlock Impact */}
              {frame >= lockSlamFrame + 18 && (
                <div
                  style={{
                    position: "absolute",
                    width: 280,
                    height: 280,
                    borderRadius: "50%",
                    border: "6px solid #F59E0B",
                    scale: pulseScale,
                    opacity: pulseOpacity,
                    pointerEvents: "none",
                  }}
                />
              )}

              {/* Heavy Metallic Padlock Slams Shut Over "?" */}
              {frame >= lockSlamFrame && (
                <div
                  style={{
                    position: "absolute",
                    zIndex: 28,
                    scale: interpolate(lockSpring, [0, 1], [2.4, 1.0]),
                  }}
                >
                  <PadlockCutout size={340} snapProgress={lockSnapProg} />
                </div>
              )}
            </div>

            {/* Layered Paper Cinema Tickets Stack */}
            <div
              style={{
                position: "relative",
                width: 640,
                height: 280,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                translate: `0px ${interpolate(ticketsEnter, [0, 1], [340, 0])}px`,
                scale: 1 + ticketsSurge * 0.12,
              }}
            >
              <div style={{ position: "absolute", top: 10, rotate: "-5deg", opacity: 0.85 }}>
                <CinemaTicketCutout
                  color="#EFE6D5"
                  header="OPENING NIGHT // IMAX"
                  main="DEC 18"
                  sub="SOLD OUT"
                />
              </div>
              <div style={{ position: "relative", zIndex: 10 }}>
                <CinemaTicketCutout
                  rotate={2}
                  color="#F59E0B"
                  header="AVENGERS: DOOMSDAY"
                  main="HOUSEFULL"
                  sub="DAY ONE RECORD"
                />
              </div>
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
