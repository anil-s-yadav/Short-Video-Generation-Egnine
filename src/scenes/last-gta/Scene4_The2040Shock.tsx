import React from "react";
import {
  Audio,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { OffthreadVideo } from "remotion";
import { antonFont, bebasFont, montserratFont } from "./fonts";
import { CinematicCaptions, CinematicOverlays } from "./common/CinematicOverlays";

export const Scene4_The2040Shock: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Part 1: Rising Neon Metrics (frames 0 to 110)
  const mapBarHeight = interpolate(frame, [10, 50], [0, 85], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const budgetBarHeight = interpolate(frame, [25, 75], [0, 95], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Part 2: Split-Flap Flip Clock (frames 110 to 234)
  const isClockPhase = frame >= 105;
  const clockSpring = spring({
    frame: frame - 105,
    fps,
    config: { damping: 12, stiffness: 180 },
  });
  const clockScale = interpolate(clockSpring, [0, 1], [0.6, 1.0]);

  // Flip through years based on frame progression
  let currentYear = "2026";
  let isFinalRed = false;
  if (frame >= 180) {
    currentYear = "2040+";
    isFinalRed = true;
  } else if (frame >= 155) {
    currentYear = "2036";
  } else if (frame >= 130) {
    currentYear = "2031";
  }

  // Camera zoom
  const brollZoom = interpolate(frame, [0, 234], [1.15, 1.3]);

  const captionSegments = [
    { text: "GAMES ARE SO MASSIVE AND EXPENSIVE NOW,", startFrame: 0, endFrame: 110 },
    { text: "GTA 7 MIGHT NOT ARRIVE BEFORE 2040.", startFrame: 110, endFrame: 234 },
  ];

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        backgroundColor: "#05070D",
        position: "relative",
        overflow: "hidden",
      }}
    >
      {/* Sound Effects on Flip Steps */}
      {(frame === 130 || frame === 155 || frame === 180) && (
        <Audio
          src={staticFile("sfx/pop.mp3")}
          volume={0.7}
          startFrom={0}
        />
      )}
      {frame >= 180 && frame <= 182 && (
        <Audio
          src={staticFile("sfx/stamp.mp3")}
          volume={0.8}
          startFrom={0}
        />
      )}

      {/* Full-Bleed B-Roll: Pure Daytime City & Street Cruising (NO end cards, cropped ESRB) */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          transform: `translate(4%, -4%) scale(${brollZoom})`,
          filter: "contrast(1.22) brightness(0.7) saturate(1.15)",
        }}
      >
        <OffthreadVideo
          src={staticFile("last-gta/vidssave.com Grand Theft Auto VI_ An Extended Look — Now Playing 1080P.mp4")}
          startFrom={0}
          volume={0}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
          }}
        />
      </div>

      <CinematicOverlays totalFrames={1812} currentGlobalFrame={452 + frame} />

      {/* PHASE 1: Rising Neon Metrics (frames 0 to 105) */}
      {!isClockPhase && (
        <div
          style={{
            position: "absolute",
            top: 360,
            left: 60,
            right: 60,
            display: "flex",
            justifyContent: "space-around",
            alignItems: "flex-end",
            height: 480,
            zIndex: 35,
          }}
        >
          {/* Metric Bar 1: Map Size */}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              width: 320,
            }}
          >
            {/* Dark Translucent Contrast Pill */}
            <div
              style={{
                backgroundColor: "rgba(10, 15, 30, 0.85)",
                border: "1.5px solid #38BDF8",
                borderRadius: 20,
                padding: "6px 20px",
                boxShadow: "0 0 18px rgba(56,189,248,0.5)",
                marginBottom: 14,
              }}
            >
              <span
                style={{
                  fontFamily: bebasFont,
                  fontSize: 34,
                  letterSpacing: "3px",
                  color: "#FFFFFF",
                  textShadow: "0 0 12px #38BDF8",
                }}
              >
                MAP SCALE ↑
              </span>
            </div>
            <div
              style={{
                width: 140,
                height: 340,
                backgroundColor: "rgba(15, 23, 42, 0.75)",
                border: "2px solid rgba(56,189,248,0.4)",
                borderRadius: 12,
                display: "flex",
                flexDirection: "column-reverse",
                overflow: "hidden",
                padding: 6,
                boxShadow: "0 0 30px rgba(56,189,248,0.3)",
              }}
            >
              <div
                style={{
                  width: "100%",
                  height: `${mapBarHeight}%`,
                  background: "linear-gradient(to top, #0284C7, #38BDF8)",
                  borderRadius: 8,
                  boxShadow: "0 0 20px #38BDF8",
                }}
              />
            </div>
            <div
              style={{
                fontFamily: montserratFont,
                fontWeight: 900,
                fontSize: 32,
                color: "#FFFFFF",
                marginTop: 14,
              }}
            >
              2.5X LEVIATHAN
            </div>
          </div>

          {/* Metric Bar 2: Budget */}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              width: 320,
            }}
          >
            {/* Dark Translucent Contrast Pill */}
            <div
              style={{
                backgroundColor: "rgba(10, 15, 30, 0.85)",
                border: "1.5px solid #F43F5E",
                borderRadius: 20,
                padding: "6px 20px",
                boxShadow: "0 0 18px rgba(244,63,94,0.5)",
                marginBottom: 14,
              }}
            >
              <span
                style={{
                  fontFamily: bebasFont,
                  fontSize: 34,
                  letterSpacing: "3px",
                  color: "#FFFFFF",
                  textShadow: "0 0 12px #F43F5E",
                }}
              >
                BUDGET ↑
              </span>
            </div>
            <div
              style={{
                width: 140,
                height: 340,
                backgroundColor: "rgba(15, 23, 42, 0.75)",
                border: "2px solid rgba(244,63,94,0.4)",
                borderRadius: 12,
                display: "flex",
                flexDirection: "column-reverse",
                overflow: "hidden",
                padding: 6,
                boxShadow: "0 0 30px rgba(244,63,94,0.3)",
              }}
            >
              <div
                style={{
                  width: "100%",
                  height: `${budgetBarHeight}%`,
                  background: "linear-gradient(to top, #BE123C, #F43F5E)",
                  borderRadius: 8,
                  boxShadow: "0 0 20px #F43F5E",
                }}
              />
            </div>
            <div
              style={{
                fontFamily: montserratFont,
                fontWeight: 900,
                fontSize: 32,
                color: "#FFFFFF",
                marginTop: 14,
              }}
            >
              $1.5B+ USD
            </div>
          </div>
        </div>
      )}

      {/* PHASE 2: Mechanical Split-Flap Flip Clock (frames 105 to 234) */}
      {isClockPhase && (
        <div
          style={{
            position: "absolute",
            top: 360,
            left: 0,
            right: 0,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 38,
            transform: `scale(${clockScale})`,
          }}
        >
          <div
            style={{
              fontFamily: bebasFont,
              fontSize: 44,
              letterSpacing: "6px",
              color: isFinalRed ? "#F87171" : "#94A3B8",
              textTransform: "uppercase",
              marginBottom: 18,
              textShadow: isFinalRed ? "0 0 20px #EF4444" : "none",
            }}
          >
            ESTIMATED GTA 7 LAUNCH
          </div>

          {/* Flip Clock Chassis */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              backgroundColor: "#0B0F19",
              border: `6px solid ${isFinalRed ? "#EF4444" : "#334155"}`,
              borderRadius: 24,
              padding: "24px 60px",
              boxShadow: isFinalRed
                ? "0 0 80px rgba(239, 68, 68, 0.8), inset 0 0 40px rgba(239, 68, 68, 0.4)"
                : "0 20px 50px rgba(0,0,0,0.9)",
              position: "relative",
            }}
          >
            {/* Split horizontal line */}
            <div
              style={{
                position: "absolute",
                top: "50%",
                left: 0,
                right: 0,
                height: 4,
                backgroundColor: "rgba(0,0,0,0.8)",
                zIndex: 2,
              }}
            />

            <span
              style={{
                fontFamily: antonFont,
                fontSize: 160,
                lineHeight: 1.0,
                letterSpacing: "8px",
                color: isFinalRed ? "#EF4444" : "#FFFFFF",
                textShadow: isFinalRed
                  ? "0 0 50px #EF4444, 0 0 100px #EF4444"
                  : "0 0 20px rgba(255,255,255,0.4)",
              }}
            >
              {currentYear}
            </span>
          </div>

          {isFinalRed && (
            <div
              style={{
                marginTop: 25,
                fontFamily: bebasFont,
                fontSize: 52,
                letterSpacing: "8px",
                color: "#FEE2E2",
                backgroundColor: "rgba(220, 38, 38, 0.6)",
                padding: "8px 32px",
                borderRadius: 12,
                border: "2px solid #EF4444",
                boxShadow: "0 0 30px rgba(239, 68, 68, 0.7)",
                textTransform: "uppercase",
              }}
            >
              14+ YEARS AWAY
            </div>
          )}
        </div>
      )}

      {/* Dynamic Captions */}
      <CinematicCaptions segments={captionSegments} />
    </div>
  );
};
