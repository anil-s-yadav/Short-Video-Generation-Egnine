import React from "react";
import {
  Audio,
  interpolate,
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
import { DoomMaskCutout, IronManHelmetCutout } from "../../components/paper/PaperSvgs";
import { DOOM_CAPTIONS_CONFIG, DOOM_TOTAL_FRAMES } from "./captionsConfig";

/**
 * Scene 5 (36.25s - 49.22s | 778 frames @ 60fps | globalOffset = 2175)
 * Reason 01: The Iron Man Trap — Torn-Paper Split Screen
 */
export const Scene5_IronManTrap: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const xSlash1 = spring({
    frame: frame - 245,
    fps,
    config: { damping: 11, stiffness: 240 },
  });
  const xSlash2 = spring({
    frame: frame - 268,
    fps,
    config: { damping: 11, stiffness: 240 },
  });

  const doomEnter = spring({
    frame: frame - 320,
    fps,
    config: { damping: 13, stiffness: 170 },
  });
  const doomZoom = frame >= 320 ? interpolate(frame, [320, 778], [0.92, 1.12]) : 0.92;

  const s1 = getImpactShake(frame, 248, 12);
  const s2 = getImpactShake(frame, 270, 12);

  // Tear line progress across middle divider
  const tearWidth = interpolate(frame, [10, 40], [0, 100], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const phrases: TimedCaptionPhrase[] = [
    {
      startFrame: 15,
      endFrame: 145,
      words: [
        { text: "REASON #1 —", startFrame: 15, endFrame: 65 },
        { text: "IRON MAN", highlight: true, color: "crimson", startFrame: 65, endFrame: 110 },
        { text: "TRAP!", highlight: true, color: "crimson", startFrame: 110, endFrame: 145 },
      ],
    },
    {
      startFrame: 145,
      endFrame: 325,
      words: [
        { text: "KEVIN FEIGE:", startFrame: 145, endFrame: 215 },
        { text: "NOT EVIL", highlight: true, color: "crimson", startFrame: 215, endFrame: 275 },
        { text: "TONY STARK", highlight: true, color: "gold", startFrame: 275, endFrame: 325 },
      ],
    },
    {
      startFrame: 325,
      endFrame: 495,
      words: [
        { text: "HE'S THE REAL", startFrame: 325, endFrame: 390 },
        { text: "VICTOR VON", highlight: true, color: "emerald", startFrame: 390, endFrame: 450 },
        { text: "DOOM!", highlight: true, color: "emerald", startFrame: 450, endFrame: 495 },
      ],
    },
    {
      startFrame: 495,
      endFrame: 645,
      words: [
        { text: "IF THE FACE", startFrame: 495, endFrame: 560 },
        { text: "WAS SHOWN...", startFrame: 560, endFrame: 645 },
      ],
    },
    {
      startFrame: 645,
      endFrame: 778,
      words: [
        { text: "FANS WOULD ONLY SEE", startFrame: 645, endFrame: 715 },
        { text: "TONY STARK!", highlight: true, color: "gold", startFrame: 715, endFrame: 778 },
      ],
    },
  ];

  return (
    <PaperCanvas
      accentGlow={frame >= 325 && frame < 500 ? "#10B981" : "#E11D48"}
      globalFrame={2175 + frame}
      totalFrames={DOOM_TOTAL_FRAMES}
    >
      <Sequence from={10} durationInFrames={65} layout="none">
        <Audio src={staticFile("sfx/paper-rip-fast.mp3")} volume={0.7} />
      </Sequence>
      <Sequence from={245} durationInFrames={30} layout="none">
        <Audio src={staticFile("sfx/stamp.mp3")} volume={0.75} />
      </Sequence>
      <Sequence from={268} durationInFrames={30} layout="none">
        <Audio src={staticFile("sfx/stamp.mp3")} volume={0.75} />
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
          justifyContent: "space-between",
          translate: `${s1.x + s2.x}px ${s1.y + s2.y}px`,
          zIndex: 20,
        }}
      >
        {/* Top Corner Reason Badge */}
        <div style={{ alignSelf: "flex-start", zIndex: 35 }}>
          <PaperStamp
            text="REASON 01 — IRON MAN TRAP"
            delay={4}
            variant="tape"
            color="#E11D48"
            fontSize={36}
            rotate={-1.5}
          />
        </div>

        {/* Torn-Paper Diagonal Split Cards */}
        <div
          style={{
            position: "relative",
            flex: 1,
            marginTop: 18,
            display: "flex",
            flexDirection: "column",
            gap: 20,
          }}
        >
          {/* UPPER HALF: CRIMSON IRON MAN HELMET + RED X TAPE */}
          <div
            style={{
              position: "relative",
              flex: 1,
              backgroundColor: "rgba(225, 29, 72, 0.2)",
              border: "4px solid #EFE6D5",
              clipPath:
                "polygon(0% 2%, 24% 0%, 58% 3%, 88% 0%, 100% 3%, 99% 92%, 78% 98%, 50% 93%, 22% 99%, 1% 94%)",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              padding: "0 36px",
              overflow: "hidden",
              boxShadow: "0 18px 34px rgba(0,0,0,0.85)",
            }}
          >
            <div style={{ position: "relative" }}>
              <IronManHelmetCutout size={280} />
              {/* Slapping Giant Red X Masking Tape */}
              {frame >= 245 && (
                <div
                  style={{
                    position: "absolute",
                    top: "44%",
                    left: -25,
                    width: 330,
                    height: 36,
                    backgroundColor: "#E11D48",
                    rotate: "-35deg",
                    scale: interpolate(xSlash1, [0, 1], [2.2, 1]),
                    boxShadow: "0 8px 16px rgba(0,0,0,0.7)",
                    border: "2px solid #0D0D10",
                  }}
                />
              )}
              {frame >= 268 && (
                <div
                  style={{
                    position: "absolute",
                    top: "44%",
                    left: -25,
                    width: 330,
                    height: 36,
                    backgroundColor: "#E11D48",
                    rotate: "35deg",
                    scale: interpolate(xSlash2, [0, 1], [2.2, 1]),
                    boxShadow: "0 8px 16px rgba(0,0,0,0.7)",
                    border: "2px solid #0D0D10",
                  }}
                />
              )}
            </div>

            <div style={{ textAlign: "right", maxWidth: 420 }}>
              <div
                style={{
                  display: "inline-block",
                  backgroundColor: "#E11D48",
                  padding: "6px 18px",
                  rotate: "2deg",
                  marginBottom: 10,
                }}
              >
                <span
                  style={{
                    fontFamily: antonFont,
                    fontSize: 42,
                    color: "#FFFFFF",
                    letterSpacing: "2px",
                  }}
                >
                  NOT TONY STARK
                </span>
              </div>
              <div
                style={{
                  fontFamily: bebasFont,
                  fontSize: 34,
                  color: "#EFE6D5",
                  letterSpacing: "2px",
                }}
              >
                KEVIN FEIGE CONFIRMED
              </div>
            </div>
          </div>

          {/* Jagged White Torn Center Divider Strip */}
          <div
            style={{
              height: 16,
              width: `${tearWidth}%`,
              backgroundColor: "#EFE6D5",
              clipPath:
                "polygon(0% 25%, 8% 75%, 18% 10%, 28% 85%, 38% 15%, 50% 80%, 62% 10%, 74% 90%, 86% 20%, 94% 75%, 100% 35%, 100% 100%, 0% 100%)",
              margin: "-10px 0",
              zIndex: 25,
              boxShadow: "0 4px 12px rgba(0,0,0,0.8)",
            }}
          />

          {/* LOWER HALF: EMERALD GLOW HOODED DOOM MASK */}
          <div
            style={{
              position: "relative",
              flex: 1,
              backgroundColor: "rgba(16, 185, 129, 0.16)",
              border: "4px solid #10B981",
              clipPath:
                "polygon(1% 4%, 24% 0%, 55% 5%, 82% 1%, 99% 5%, 100% 98%, 74% 96%, 44% 100%, 16% 96%, 0% 99%)",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              padding: "0 36px",
              overflow: "hidden",
              boxShadow: "0 18px 34px rgba(0,0,0,0.85), inset 0 0 36px rgba(16,185,129,0.22)",
            }}
          >
            <div style={{ textAlign: "left", maxWidth: 420 }}>
              <div
                style={{
                  display: "inline-block",
                  backgroundColor: "#10B981",
                  padding: "6px 18px",
                  rotate: "-2deg",
                  marginBottom: 10,
                }}
              >
                <span
                  style={{
                    fontFamily: antonFont,
                    fontSize: 42,
                    color: "#0D0D10",
                    letterSpacing: "2px",
                  }}
                >
                  VICTOR VON DOOM
                </span>
              </div>
              <div
                style={{
                  fontFamily: bebasFont,
                  fontSize: 34,
                  color: "#EFE6D5",
                  letterSpacing: "2px",
                }}
              >
                THE TRUE VILLAIN
              </div>
            </div>

            <div
              style={{
                scale: frame >= 320 ? interpolate(doomEnter, [0, 1], [0.7, 1]) * doomZoom : 0.92,
              }}
            >
              <DoomMaskCutout size={290} glowingEyes withPaperHalo />
            </div>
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
