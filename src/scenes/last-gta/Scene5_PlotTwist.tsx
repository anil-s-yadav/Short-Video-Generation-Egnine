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

export const Scene5_PlotTwist: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // 1. Hazard Glitch Flash at start (frames 0 to 22)
  const isGlitchPhase = frame < 24;
  const glitchStrobe = (frame % 3 === 0);

  // 2. Vertical Stream Scrolling (frames 25 to 190)
  const streamScrollY = interpolate(frame, [25, 200], [200, -280], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // 3. Gold Revenue Counter Slam (frames 200 to 381)
  const revenueFrame = 200;
  const isRevenuePhase = frame >= revenueFrame;
  const revenueSpring = spring({
    frame: frame - revenueFrame,
    fps,
    config: { damping: 11, stiffness: 160 },
  });
  const revenueScale = interpolate(revenueSpring, [0, 1], [0.6, 1.0]);

  // Counting up billions
  const billionCount = interpolate(frame, [revenueFrame, revenueFrame + 80], [1.2, 9.8], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // B-roll camera continuous motion
  const brollZoom = interpolate(frame, [0, 381], [1.14, 1.32]);

  const captionSegments = [
    { text: "PLOT TWIST: ROCKSTAR MAY NOT EVEN NEED GTA 7.", startFrame: 0, endFrame: 170 },
    { text: "GTA ONLINE KEPT GTA 5 ALIVE FOR 13 YEARS—", startFrame: 170, endFrame: 290 },
    { text: "PRINTING BILLIONS OF DOLLARS.", startFrame: 290, endFrame: 381 },
  ];

  const updateMilestones = [
    { year: "2013", title: "GTA ONLINE LAUNCH" },
    { year: "2015", title: "HEISTS UPDATE" },
    { year: "2018", title: "AFTER HOURS NIGHTCLUBS" },
    { year: "2020", title: "CAYO PERICO HEIST" },
    { year: "2022", title: "NEXT-GEN EXPANDED" },
    { year: "2024", title: "BOTTOM DOLLAR BOUNTIES" },
  ];

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        backgroundColor: "#05060A",
        position: "relative",
        overflow: "hidden",
      }}
    >
      {/* Sound Effect on Glitch & Revenue Slam */}
      {frame === 1 && (
        <Audio
          src={staticFile("sfx/whoosh.mp3")}
          volume={0.8}
          startFrom={0}
        />
      )}
      {frame === revenueFrame && (
        <Audio
          src={staticFile("sfx/stamp.mp3")}
          volume={0.8}
          startFrom={0}
        />
      )}

      {/* Full-Bleed B-Roll */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          transform: `scale(${brollZoom})`,
          filter: "contrast(1.22) brightness(0.65) saturate(1.25)",
        }}
      >
        <OffthreadVideo
          src={staticFile("last-gta/gta-6-trailer-3-1920-ytshorts.savetube.me.mp4")}
          startFrom={0}
          volume={0}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
          }}
        />
      </div>

      <CinematicOverlays totalFrames={1812} currentGlobalFrame={686 + frame} />

      {/* GLITCH PHASE: Warning Banner (0 to 24 frames) */}
      {isGlitchPhase && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            backgroundColor: glitchStrobe ? "rgba(234, 179, 8, 0.95)" : "rgba(0,0,0,0.9)",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            zIndex: 50,
          }}
        >
          <div
            style={{
              fontFamily: antonFont,
              fontSize: 140,
              letterSpacing: "8px",
              color: glitchStrobe ? "#000000" : "#EAB308",
              textTransform: "uppercase",
              textAlign: "center",
              transform: `skewX(${glitchStrobe ? -10 : 8}deg)`,
              textShadow: "0 0 40px rgba(0,0,0,0.8)",
            }}
          >
            PLOT TWIST!
          </div>
        </div>
      )}

      {/* PHASE 2: Scrolling Update Stream (frames 25 to 195) */}
      {!isGlitchPhase && !isRevenuePhase && (
        <div
          style={{
            position: "absolute",
            top: 360,
            left: 80,
            right: 80,
            height: 480,
            overflow: "hidden",
            zIndex: 35,
            maskImage:
              "linear-gradient(to bottom, transparent 0%, black 20%, black 80%, transparent 100%)",
          }}
        >
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: 22,
              transform: `translateY(${streamScrollY}px)`,
            }}
          >
            {updateMilestones.map((m, idx) => (
              <div
                key={idx}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 24,
                  backgroundColor: "rgba(15, 23, 42, 0.8)",
                  padding: "16px 28px",
                  borderRadius: 14,
                  borderLeft: "6px solid #EAB308",
                  boxShadow: "0 10px 30px rgba(0,0,0,0.6)",
                }}
              >
                <span
                  style={{
                    fontFamily: bebasFont,
                    fontSize: 44,
                    letterSpacing: "3px",
                    color: "#EAB308",
                  }}
                >
                  {m.year}
                </span>
                <span
                  style={{
                    fontFamily: montserratFont,
                    fontWeight: 800,
                    fontSize: 26,
                    color: "#F8FAFC",
                    textTransform: "uppercase",
                  }}
                >
                  {m.title}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* PHASE 3: Spinning Gold Revenue Ticker (frames 200 to 381) */}
      {isRevenuePhase && (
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
            transform: `scale(${revenueScale})`,
          }}
        >
          <div
            style={{
              fontFamily: bebasFont,
              fontSize: 44,
              letterSpacing: "6px",
              color: "#FDE047",
              textTransform: "uppercase",
              marginBottom: 16,
              textShadow: "0 0 20px #EAB308",
            }}
          >
            GTA 5 + ONLINE LIFETIME REVENUE
          </div>

          <div
            style={{
              fontFamily: antonFont,
              fontSize: 140,
              lineHeight: 0.95,
              letterSpacing: "4px",
              color: "#FACC15",
              textShadow:
                "0 0 50px rgba(234,179,8,0.8), 0 0 100px rgba(234,179,8,0.5), 0 10px 30px rgba(0,0,0,0.9)",
              WebkitTextStroke: "3px #000000",
              textAlign: "center",
            }}
          >
            ${billionCount.toFixed(1)}B+
          </div>

          <div
            style={{
              marginTop: 26,
              fontFamily: bebasFont,
              fontSize: 54,
              letterSpacing: "6px",
              color: "#FEF08A",
              backgroundColor: "rgba(161, 98, 7, 0.65)",
              border: "3px solid #EAB308",
              padding: "12px 42px",
              borderRadius: 16,
              boxShadow: "0 0 40px rgba(234,179,8,0.6)",
              textTransform: "uppercase",
            }}
          >
            $BILLIONS PRINTED
          </div>
        </div>
      )}

      {/* Dynamic Captions */}
      <CinematicCaptions segments={captionSegments} />
    </div>
  );
};
