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

export const Scene2_KillExcuse: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // 1. Continuous camera push-in zoom
  const brollZoom = interpolate(frame, [0, 118], [1.14, 1.26]);

  // 2. Parallax floating keywords
  const driftY1 = interpolate(frame, [0, 118], [120, -140]);
  const driftY2 = interpolate(frame, [0, 118], [-80, 180]);
  const driftY3 = interpolate(frame, [0, 118], [150, -120]);

  // 3. Kinetic Text "OUT OF IDEAS?"
  const textSpring = spring({
    frame,
    fps,
    config: { damping: 14, stiffness: 160 },
  });
  const textScale = interpolate(textSpring, [0, 1], [0.75, 1.0]);

  // 4. Hot-Pink Laser Slash Animation starting at frame 25
  const slashStart = 25;
  const slashProgress = interpolate(frame, [slashStart, slashStart + 12], [0, 100], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const captionSegments = [
    { text: "AND NO—", startFrame: 0, endFrame: 35 },
    { text: "ROCKSTAR DIDN'T RUN OUT OF IDEAS.", startFrame: 35, endFrame: 118 },
  ];

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        backgroundColor: "#000000",
        position: "relative",
        overflow: "hidden",
      }}
    >
      {/* Sound Effect on Neon Slash */}
      {frame >= slashStart && (
        <Audio
          src={staticFile("sfx/whoosh.mp3")}
          volume={0.7}
          startFrom={0}
        />
      )}

      {/* Full-Bleed B-Roll with Object Cover */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          transform: `scale(${brollZoom})`,
          filter: "contrast(1.2) saturate(1.3) brightness(0.8)",
        }}
      >
        <OffthreadVideo
          src={staticFile("last-gta/gta-6-trailer-3-1920-ytshorts.savetube.me.mp4")}
          startFrom={120}
          volume={0}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
          }}
        />
      </div>

      {/* Dark Purple Radial Mask & Vignette */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "radial-gradient(circle at 50% 45%, rgba(67, 24, 120, 0.45) 0%, rgba(15, 6, 30, 0.85) 60%, rgba(0,0,0,0.95) 100%)",
        }}
      />

      <CinematicOverlays totalFrames={1812} currentGlobalFrame={115 + frame} />

      {/* Floating Parallax Depth Keywords */}
      <div
        style={{
          position: "absolute",
          top: "28%",
          left: 60,
          transform: `translateY(${driftY1}px)`,
          fontFamily: bebasFont,
          fontSize: 64,
          letterSpacing: "8px",
          color: "rgba(255, 255, 255, 0.18)",
          filter: "blur(3px)",
          textTransform: "uppercase",
          pointerEvents: "none",
        }}
      >
        HEISTS
      </div>
      <div
        style={{
          position: "absolute",
          top: "55%",
          right: 70,
          transform: `translateY(${driftY2}px)`,
          fontFamily: bebasFont,
          fontSize: 72,
          letterSpacing: "8px",
          color: "rgba(236, 72, 153, 0.22)",
          filter: "blur(4px)",
          textTransform: "uppercase",
          pointerEvents: "none",
        }}
      >
        STORIES
      </div>
      <div
        style={{
          position: "absolute",
          top: "40%",
          left: 120,
          transform: `translateY(${driftY3}px)`,
          fontFamily: bebasFont,
          fontSize: 54,
          letterSpacing: "6px",
          color: "rgba(6, 182, 212, 0.2)",
          filter: "blur(2.5px)",
          textTransform: "uppercase",
          pointerEvents: "none",
        }}
      >
        CITIES
      </div>

      {/* Main Kinetic Typography with Slash */}
      <div
        style={{
          position: "absolute",
          top: 420,
          left: 0,
          right: 0,
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          flexDirection: "column",
          zIndex: 35,
          pointerEvents: "none",
        }}
      >
        <div
          style={{
            position: "relative",
            display: "inline-block",
            transform: `scale(${textScale})`,
          }}
        >
          <div
            style={{
              fontFamily: antonFont,
              fontSize: 125,
              lineHeight: 1.0,
              letterSpacing: "3px",
              color: "#FFFFFF",
              textTransform: "uppercase",
              textAlign: "center",
              textShadow:
                "0 0 35px rgba(236, 72, 153, 0.5), 0 10px 30px rgba(0,0,0,0.9)",
              WebkitTextStroke: "3px #000000",
            }}
          >
            OUT OF
            <br />
            IDEAS?
          </div>

          {/* Violent Hot-Pink Neon Slash */}
          {frame >= slashStart && (
            <svg
              style={{
                position: "absolute",
                top: 0,
                left: -40,
                width: 600,
                height: 300,
                overflow: "visible",
                filter: "drop-shadow(0 0 20px #FF007F)",
              }}
            >
              <line
                x1="20"
                y1="260"
                x2={`${20 + (slashProgress / 100) * 540}`}
                y2={`${260 - (slashProgress / 100) * 220}`}
                stroke="#FF007F"
                strokeWidth="14"
                strokeLinecap="round"
              />
              <line
                x1="20"
                y1="260"
                x2={`${20 + (slashProgress / 100) * 540}`}
                y2={`${260 - (slashProgress / 100) * 220}`}
                stroke="#FFFFFF"
                strokeWidth="5"
                strokeLinecap="round"
              />
            </svg>
          )}
        </div>
      </div>

      {/* Dynamic Captions */}
      <CinematicCaptions segments={captionSegments} />
    </div>
  );
};
