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
import { antonFont, bebasFont, courierFont } from "../../components/paper/fonts";
import { PaperCanvas } from "../../components/paper/PaperCanvas";
import { getImpactShake, PaperStamp } from "../../components/paper/PaperStamp";
import { DoomMaskCutout, MoneyBillCutout } from "../../components/paper/PaperSvgs";
import { TornPaperCard } from "../../components/paper/TornPaperCard";
import { DOOM_CAPTIONS_CONFIG, DOOM_TOTAL_FRAMES, DOOM_TRAILER_SRC } from "./captionsConfig";

/**
 * Scene 1 (0.00s - 9.00s | 540 frames @ 60fps)
 * Hook: "$100 MILLION DEAL" -> Doom mask slams over money -> rips open to reveal masked Doom.
 */
export const Scene1_HookDeal: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Part A (0-355f): $100M counter + fanned money
  // Part B (355-540f): Mask slams at 355f, rips open at 425f revealing trailer clip
  const isFaceHiddenPhase = frame >= 355;
  const maskSlamFrame = 355;
  const ripFrame = 425;

  const counterProg = interpolate(frame, [10, 145], [0, 100], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const moneyAmount = Math.round(counterProg);

  const maskEntrySpring = spring({
    frame: frame - maskSlamFrame,
    fps,
    config: { damping: 11, stiffness: 220, mass: 0.7 },
  });
  const maskScale = isFaceHiddenPhase ? interpolate(maskEntrySpring, [0, 1], [2.4, 1]) : 0;

  const ripProgress = interpolate(frame, [ripFrame, ripFrame + 22], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Impact shake on initial $100M slam (15f), mask slap (355f), and mask rip (425f)
  const shake1 = getImpactShake(frame, 12, 10);
  const shake2 = getImpactShake(frame, maskSlamFrame, 16);
  const shake3 = getImpactShake(frame, ripFrame, 14);
  const sx = shake1.x + shake2.x + shake3.x;
  const sy = shake1.y + shake2.y + shake3.y;

  const headerSpring = spring({
    frame,
    fps,
    config: { damping: 14, stiffness: 180 },
  });

  const phrases: TimedCaptionPhrase[] = [
    {
      startFrame: 0,
      endFrame: 110,
      words: [
        { text: "MARVEL", highlight: true, color: "crimson", startFrame: 0, endFrame: 35 },
        { text: "PAID ITS", startFrame: 35, endFrame: 70 },
        { text: "BIGGEST STAR", startFrame: 70, endFrame: 110 },
      ],
    },
    {
      startFrame: 110,
      endFrame: 235,
      words: [
        { text: "A MASSIVE", startFrame: 110, endFrame: 155 },
        { text: "$100 MILLION", highlight: true, color: "gold", startFrame: 155, endFrame: 205 },
        { text: "DEAL", startFrame: 205, endFrame: 235 },
      ],
    },
    {
      startFrame: 235,
      endFrame: 355,
      words: [
        { text: "IN THE", startFrame: 235, endFrame: 280 },
        { text: "WHOLE", startFrame: 280, endFrame: 320 },
        { text: "TRAILER...", startFrame: 320, endFrame: 355 },
      ],
    },
    {
      startFrame: 355,
      endFrame: 440,
      words: [
        { text: "THEY", startFrame: 355, endFrame: 380 },
        { text: "HID HIS", highlight: true, color: "crimson", startFrame: 380, endFrame: 415 },
        { text: "FACE!", highlight: true, color: "crimson", startFrame: 415, endFrame: 440 },
      ],
    },
    {
      startFrame: 440,
      endFrame: 540,
      words: [
        { text: "COMPLETELY", startFrame: 440, endFrame: 485 },
        { text: "HIDDEN?!", highlight: true, color: "emerald", startFrame: 485, endFrame: 540 },
      ],
    },
  ];

  return (
    <PaperCanvas
      accentGlow={isFaceHiddenPhase ? "#10B981" : "#F59E0B"}
      globalFrame={frame}
      totalFrames={DOOM_TOTAL_FRAMES}
    >
      {/* Audio SFX */}
      <Sequence from={10} durationInFrames={75} layout="none">
        <Audio src={staticFile("doom-mask/sfx-sub-boom.mp3")} volume={0.75} />
      </Sequence>
      <Sequence from={40} durationInFrames={35} layout="none">
        <Audio src={staticFile("sfx/whoosh.mp3")} volume={0.55} />
      </Sequence>
      <Sequence from={maskSlamFrame} durationInFrames={75} layout="none">
        <Audio src={staticFile("sfx/door-slam.mp3")} volume={0.8} />
      </Sequence>
      <Sequence from={ripFrame} durationInFrames={65} layout="none">
        <Audio src={staticFile("sfx/paper-rip-fast.mp3")} volume={0.85} />
      </Sequence>

      {/* Safe Visual Workspace: 12% to 72% top, clear of right 15% */}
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
          justifyContent: "flex-start",
          translate: `${sx}px ${sy}px`,
          zIndex: 20,
        }}
      >
        {/* Top Paper Header */}
        <div
          style={{
            backgroundColor: isFaceHiddenPhase ? "#0D0D10" : "#EFE6D5",
            border: `4px solid ${isFaceHiddenPhase ? "#10B981" : "#0D0D10"}`,
            padding: "10px 28px",
            rotate: isFaceHiddenPhase ? "1.2deg" : "-1.5deg",
            scale: interpolate(headerSpring, [0, 1], [0.7, 1]),
            boxShadow: "0 12px 24px rgba(0,0,0,0.85)",
            marginBottom: 24,
          }}
        >
          <span
            style={{
              fontFamily: antonFont,
              fontSize: 54,
              letterSpacing: "3px",
              color: isFaceHiddenPhase ? "#10B981" : "#0D0D10",
            }}
          >
            {isFaceHiddenPhase ? "FACE HIDDEN?" : "$100 MILLION DEAL"}
          </span>
        </div>

        {/* Center Layered Stage */}
        <div
          style={{
            position: "relative",
            width: 820,
            height: 820,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          {/* Fanned Torn Paper Cash Bills Background */}
          <div
            style={{
              position: "relative",
              width: 760,
              height: 440,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              opacity: ripProgress > 0.2 ? 1 - ripProgress : 1,
            }}
          >
            <div style={{ position: "absolute", left: 40, top: 80 }}>
              <MoneyBillCutout rotate={-18} delay={12} scale={0.95} />
            </div>
            <div style={{ position: "absolute", right: 40, top: 75 }}>
              <MoneyBillCutout rotate={16} delay={24} scale={0.95} />
            </div>
            <div style={{ position: "absolute", left: 165, top: 155 }}>
              <MoneyBillCutout rotate={-6} delay={36} scale={1.05} />
            </div>
            <div style={{ position: "absolute", right: 165, top: 165 }}>
              <MoneyBillCutout rotate={8} delay={48} scale={1.02} />
            </div>

            {/* Huge Animated $100,000,000 Paper Ticker Badge */}
            <div
              style={{
                position: "relative",
                zIndex: 15,
                backgroundColor: "#0D0D10",
                border: "5px solid #F59E0B",
                padding: "16px 32px",
                rotate: "-2deg",
                boxShadow: "0 20px 40px rgba(0,0,0,0.9), 0 0 30px rgba(245,158,11,0.35)",
              }}
            >
              <div
                style={{
                  fontFamily: courierFont,
                  fontWeight: 700,
                  fontSize: 22,
                  color: "#EFE6D5",
                  letterSpacing: "3px",
                  textAlign: "center",
                }}
              >
                REPORTED RDJ PAYCHECK
              </div>
              <div
                style={{
                  fontFamily: antonFont,
                  fontSize: 82,
                  color: "#F59E0B",
                  letterSpacing: "2px",
                  lineHeight: 1.0,
                  textAlign: "center",
                }}
              >
                ${moneyAmount},000,000
              </div>
            </div>
          </div>

          {/* TornPaperCard Revealing Masked Doom Behind Mask Rip (frames 425-540) */}
          {frame >= ripFrame && (
            <div
              style={{
                position: "absolute",
                inset: 0,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                zIndex: 18,
              }}
            >
              <TornPaperCard
                width={790}
                height={430}
                rotate={-1.5}
                seed={11}
                halftone
                halftoneTint="emerald"
                tapeCorners={["topLeft", "bottomRight"]}
                label="MASKED DR. DOOM"
                enterDelay={ripFrame}
                enterFrom="pop"
              >
                <OffthreadVideo
                  src={staticFile(DOOM_TRAILER_SRC)}
                  trimBefore={Math.round(85.2 * fps)}
                  playbackRate={0.55}
                  muted={true}
                  volume={0}
                  style={{
                    width: "100%",
                    height: "100%",
                    objectFit: "cover",
                    filter: "contrast(1.22) brightness(0.98)",
                  }}
                />
              </TornPaperCard>
            </div>
          )}

          {/* Part B: Doctor Doom Metallic Mask Cutout Slams Over Money -> Rips Apart */}
          {isFaceHiddenPhase && ripProgress < 1 && (
            <div
              style={{
                position: "absolute",
                inset: 0,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                scale: maskScale,
                zIndex: 28,
              }}
            >
              <DoomMaskCutout
                size={410}
                glowingEyes
                splitProgress={ripProgress}
              />

              {/* Red HIDDEN Stamp pinned onto the mask */}
              {ripProgress < 0.25 && (
                <div style={{ position: "absolute", bottom: 130, zIndex: 32 }}>
                  <PaperStamp
                    text="HIDDEN"
                    delay={maskSlamFrame + 8}
                    color="#E11D48"
                    fontSize={74}
                    rotate={-10}
                  />
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Synced Safe-Zone Dynamic Captions */}
      <DynamicCaptions
        phrases={phrases}
        captionsConfig={DOOM_CAPTIONS_CONFIG}
        safeZoneMode="paperShorts"
      />
    </PaperCanvas>
  );
};
