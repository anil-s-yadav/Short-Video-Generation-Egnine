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
import { TornPaperCard } from "../../components/paper/TornPaperCard";
import { DOOM_CAPTIONS_CONFIG, DOOM_TOTAL_FRAMES, DOOM_TRAILER_SRC } from "./captionsConfig";

/**
 * Scene 8 (74.93s - 87.67s | 764 frames @ 60fps | globalOffset = 4496)
 * Marvel's Masterstroke + Side-by-side DOOMSDAY vs SECRET WARS Voting Cards
 */
export const Scene8_MasterstrokeVote: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const voteFrame = 378;
  const whipScale = interpolate(frame, [0, 20], [1.28, 1.0], {
    extrapolateRight: "clamp",
  });
  const shake = getImpactShake(frame, 185, 13);

  const voteLeft = spring({
    frame: frame - voteFrame,
    fps,
    config: { damping: 12, stiffness: 190 },
  });
  const voteRight = spring({
    frame: frame - (voteFrame + 95),
    fps,
    config: { damping: 12, stiffness: 190 },
  });

  // Pulsing comment arrow inside safe space above bottom 22%
  const arrowBob = Math.sin(frame * 0.25) * 8;

  const phrases: TimedCaptionPhrase[] = [
    {
      startFrame: 12,
      endFrame: 205,
      words: [
        { text: "HIDING THE FACE", startFrame: 12, endFrame: 110 },
        { text: "ISN'T A WASTE —", startFrame: 110, endFrame: 205 },
      ],
    },
    {
      startFrame: 205,
      endFrame: 378,
      words: [
        { text: "IT'S MARVEL'S", startFrame: 205, endFrame: 280 },
        { text: "MASTERSTROKE!", highlight: true, color: "emerald", startFrame: 280, endFrame: 378 },
      ],
    },
    {
      startFrame: 378,
      endFrame: 575,
      words: [
        { text: "TELL US BELOW:", startFrame: 378, endFrame: 445 },
        { text: "UNMASK IN", startFrame: 445, endFrame: 505 },
        { text: "DOOMSDAY?", highlight: true, color: "emerald", startFrame: 505, endFrame: 575 },
      ],
    },
    {
      startFrame: 575,
      endFrame: 764,
      words: [
        { text: "OR WAIT UNTIL", startFrame: 575, endFrame: 655 },
        { text: "SECRET WARS?", highlight: true, color: "gold", startFrame: 655, endFrame: 764 },
      ],
    },
  ];

  return (
    <PaperCanvas
      accentGlow={frame >= voteFrame ? "#F59E0B" : "#10B981"}
      globalFrame={4496 + frame}
      totalFrames={DOOM_TOTAL_FRAMES}
    >
      <Sequence from={0} durationInFrames={35} layout="none">
        <Audio src={staticFile("sfx/whoosh.mp3")} volume={0.7} />
      </Sequence>
      <Sequence from={185} durationInFrames={35} layout="none">
        <Audio src={staticFile("sfx/stamp.mp3")} volume={0.8} />
      </Sequence>
      <Sequence from={voteFrame} durationInFrames={22} layout="none">
        <Audio src={staticFile("sfx/pop.mp3")} volume={0.7} />
      </Sequence>
      <Sequence from={voteFrame + 95} durationInFrames={22} layout="none">
        <Audio src={staticFile("sfx/pop.mp3")} volume={0.7} />
      </Sequence>

      <div
        style={{
          position: "absolute",
          top: 235,
          bottom: 585,
          left: 44,
          right: 164,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "space-between",
          scale: whipScale,
          translate: `${shake.x}px ${shake.y}px`,
          zIndex: 20,
        }}
      >
        {/* Top Sharpest Masked Doom Trailer Card */}
        <div style={{ position: "relative" }}>
          <TornPaperCard
            width={810}
            height={420}
            rotate={-1.5}
            seed={88}
            halftone
            halftoneTint="emerald"
            tapeCorners={["topLeft", "topRight"]}
            label="MARVEL'S MASTERSTROKE"
            enterDelay={0}
            enterFrom="pop"
            style={{
              filter: "drop-shadow(0 0 32px rgba(16,185,129,0.5)) drop-shadow(0 22px 30px rgba(0,0,0,0.92))",
            }}
          >
            <OffthreadVideo
              src={staticFile(DOOM_TRAILER_SRC)}
              trimBefore={Math.round(85.2 * fps)}
              playbackRate={0.3}
              muted={true}
              volume={0}
              style={{ width: "100%", height: "100%", objectFit: "cover" }}
            />
          </TornPaperCard>

          <div style={{ position: "absolute", top: -18, right: 20, zIndex: 35 }}>
            <PaperStamp
              text="MASTERSTROKE!"
              delay={185}
              color="#10B981"
              fontSize={44}
              rotate={6}
            />
          </div>
        </div>

        {/* Bottom Voting Torn-Paper Clash Cards (frames 378-764) */}
        {frame >= voteFrame && (
          <div
            style={{
              width: "100%",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 14,
            }}
          >
            <div
              style={{
                width: "100%",
                display: "flex",
                justifyContent: "space-between",
                gap: 22,
              }}
            >
              {/* Option 1: DOOMSDAY */}
              <div
                style={{
                  flex: 1,
                  backgroundColor: "#EFE6D5",
                  border: "5px solid #10B981",
                  padding: "16px 18px",
                  rotate: "-2.5deg",
                  scale: interpolate(voteLeft, [0, 1], [0.5, 1]),
                  clipPath:
                    "polygon(1% 2%, 45% 0%, 99% 2%, 98% 98%, 52% 100%, 2% 97%)",
                  textAlign: "center",
                  boxShadow: "0 18px 30px rgba(0,0,0,0.9), 0 0 24px rgba(16,185,129,0.35)",
                }}
              >
                <div
                  style={{
                    fontFamily: bebasFont,
                    fontSize: 28,
                    color: "#065F46",
                    letterSpacing: "3px",
                  }}
                >
                  OPTION A // UNMASK IN
                </div>
                <div
                  style={{
                    fontFamily: antonFont,
                    fontSize: 54,
                    color: "#0D0D10",
                    lineHeight: 1.0,
                    marginTop: 4,
                  }}
                >
                  DOOMSDAY
                </div>
              </div>

              {/* Option 2: SECRET WARS */}
              <div
                style={{
                  flex: 1,
                  backgroundColor: "#EFE6D5",
                  border: "5px solid #E11D48",
                  padding: "16px 18px",
                  rotate: "2.5deg",
                  scale: frame >= voteFrame + 95 ? interpolate(voteRight, [0, 1], [0.5, 1]) : 0.9,
                  opacity: frame >= voteFrame + 95 ? 1 : 0.4,
                  clipPath:
                    "polygon(1% 2%, 45% 0%, 99% 2%, 98% 98%, 52% 100%, 2% 97%)",
                  textAlign: "center",
                  boxShadow: "0 18px 30px rgba(0,0,0,0.9), 0 0 24px rgba(245,158,11,0.35)",
                }}
              >
                <div
                  style={{
                    fontFamily: bebasFont,
                    fontSize: 28,
                    color: "#E11D48",
                    letterSpacing: "3px",
                  }}
                >
                  OPTION B // SAVE FOR
                </div>
                <div
                  style={{
                    fontFamily: antonFont,
                    fontSize: 50,
                    color: "#0D0D10",
                    lineHeight: 1.0,
                    marginTop: 4,
                  }}
                >
                  SECRET WARS
                </div>
              </div>
            </div>

            {/* Subtle Pulsing Comment CTA Indicator */}
            <div
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 12,
                backgroundColor: "#0D0D10",
                border: "3px solid #F59E0B",
                padding: "6px 26px",
                translate: `0px ${arrowBob}px`,
                boxShadow: "0 12px 24px rgba(0,0,0,0.85)",
              }}
            >
              <span
                style={{
                  fontFamily: bebasFont,
                  fontSize: 34,
                  letterSpacing: "4px",
                  color: "#F59E0B",
                }}
              >
                COMMENT YOUR VOTE 👇
              </span>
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
