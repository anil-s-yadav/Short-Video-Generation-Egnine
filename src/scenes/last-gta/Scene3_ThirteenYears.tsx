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

export const Scene3_ThirteenYears: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Whip pan transition at the beginning (frames 0 to 25)
  const whipX = interpolate(frame, [0, 22], [-300, 0], {
    extrapolateRight: "clamp",
  });
  const whipOpacity = interpolate(frame, [0, 15], [0, 1], {
    extrapolateRight: "clamp",
  });

  // Moving Synthwave 3D Perspective Grid
  const gridOffsetY = (frame * 6) % 80;

  // Timeline Laser Progress (frames 30 to 110)
  const laserProgress = interpolate(frame, [30, 110], [0, 100], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Giant 13 YEARS Detonation (at frame 115)
  const boomFrame = 115;
  const boomSpring = spring({
    frame: frame - boomFrame,
    fps,
    config: { damping: 9, stiffness: 170, mass: 0.9 },
  });
  const boomScale = interpolate(boomSpring, [0, 1], [0.4, 1.0]);
  const boomOpacity = frame >= boomFrame ? interpolate(boomSpring, [0, 0.3, 1], [0, 0.9, 1]) : 0;

  // Shockwave ring expansion
  const shockwaveScale = interpolate(frame, [boomFrame, boomFrame + 25], [0.8, 2.5], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const shockwaveOpacity = interpolate(frame, [boomFrame, boomFrame + 25], [0.9, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const captionSegments = [
    { text: "JUST THINK.", startFrame: 0, endFrame: 40 },
    { text: "GTA 5 DROPPED IN 2013.", startFrame: 40, endFrame: 110 },
    { text: "GTA 6 TOOK 13 FULL YEARS.", startFrame: 110, endFrame: 219 },
  ];

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        backgroundColor: "#070B14",
        position: "relative",
        overflow: "hidden",
        transform: `translateX(${whipX}px)`,
        opacity: whipOpacity,
      }}
    >
      {/* Sound Effect on Boom Detonation */}
      {frame >= boomFrame && (
        <Audio
          src={staticFile("sfx/stamp.mp3")}
          volume={0.75}
          startFrom={0}
        />
      )}

      {/* Atmospheric B-Roll layer (Shifted to crop ESRB bottom-left watermark) */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          transform: "translate(4%, -4%) scale(1.16)",
          transformOrigin: "center center",
          opacity: 0.5,
          filter: "contrast(1.2) brightness(0.65) saturate(1.2)",
        }}
      >
        <OffthreadVideo
          src={staticFile("last-gta/vidssave.com Grand Theft Auto VI_ An Extended Look — Now Playing 1080P.mp4")}
          startFrom={165}
          volume={0}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
          }}
        />
      </div>

      {/* 3D Moving Synthwave Perspective Grid */}
      <div
        style={{
          position: "absolute",
          bottom: 0,
          left: 0,
          right: 0,
          height: "65%",
          perspective: 600,
          transformStyle: "preserve-3d",
          overflow: "hidden",
          pointerEvents: "none",
        }}
      >
        <div
          style={{
            position: "absolute",
            width: "200%",
            left: "-50%",
            height: "140%",
            bottom: "-20%",
            transform: "rotateX(72deg)",
            transformOrigin: "bottom center",
            backgroundImage: `
              linear-gradient(to right, rgba(6, 182, 212, 0.4) 2px, transparent 2px),
              linear-gradient(to bottom, rgba(236, 72, 153, 0.4) 2px, transparent 2px)
            `,
            backgroundSize: "80px 80px",
            backgroundPosition: `0px ${gridOffsetY}px`,
            maskImage: "linear-gradient(to top, rgba(0,0,0,1) 40%, rgba(0,0,0,0) 95%)",
          }}
        />
      </div>

      <CinematicOverlays totalFrames={1812} currentGlobalFrame={233 + frame} />

      {/* Moving Timeline Laser Bar (2013 -> 2026) */}
      <div
        style={{
          position: "absolute",
          top: 360,
          left: 80,
          right: 80,
          zIndex: 35,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
        }}
      >
        <div
          style={{
            width: "100%",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: 20,
          }}
        >
          <div style={{ textAlign: "left" }}>
            <span
              style={{
                fontFamily: bebasFont,
                fontSize: 44,
                letterSpacing: "4px",
                color: "#94A3B8",
              }}
            >
              2013
            </span>
            <div
              style={{
                fontFamily: montserratFont,
                fontSize: 22,
                fontWeight: 900,
                color: "#38BDF8",
              }}
            >
              GTA V
            </div>
          </div>

          <div style={{ textAlign: "right" }}>
            <span
              style={{
                fontFamily: bebasFont,
                fontSize: 44,
                letterSpacing: "4px",
                color: laserProgress >= 95 ? "#FF9F1C" : "#94A3B8",
              }}
            >
              2026
            </span>
            <div
              style={{
                fontFamily: montserratFont,
                fontSize: 22,
                fontWeight: 900,
                color: laserProgress >= 95 ? "#FF9F1C" : "#64748B",
              }}
            >
              GTA VI
            </div>
          </div>
        </div>

        {/* Laser Track */}
        <div
          style={{
            position: "relative",
            width: "100%",
            height: 12,
            backgroundColor: "rgba(255,255,255,0.15)",
            borderRadius: 6,
            overflow: "visible",
          }}
        >
          <div
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              height: "100%",
              width: `${laserProgress}%`,
              background: "linear-gradient(90deg, #38BDF8, #F43F5E, #FF9F1C)",
              borderRadius: 6,
              boxShadow: "0 0 20px #FF9F1C",
            }}
          />
          {/* Laser Head */}
          <div
            style={{
              position: "absolute",
              top: -8,
              left: `calc(${laserProgress}% - 14px)`,
              width: 28,
              height: 28,
              borderRadius: "50%",
              backgroundColor: "#FFFFFF",
              boxShadow: "0 0 25px #06B6D4, 0 0 50px #F43F5E",
            }}
          />
        </div>
      </div>

      {/* Giant Detonating "13 YEARS" */}
      {frame >= boomFrame && (
        <div
          style={{
            position: "absolute",
            top: 560,
            left: 0,
            right: 0,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 38,
          }}
        >
          {/* Expanding Shockwave Ring */}
          <div
            style={{
              position: "absolute",
              width: 420,
              height: 420,
              borderRadius: "50%",
              border: "6px solid #FF9F1C",
              transform: `scale(${shockwaveScale})`,
              opacity: shockwaveOpacity,
              boxShadow: "0 0 50px #FF9F1C",
              pointerEvents: "none",
            }}
          />

          <div
            style={{
              transform: `scale(${boomScale})`,
              opacity: boomOpacity,
              textAlign: "center",
            }}
          >
            <div
              style={{
                fontFamily: antonFont,
                fontSize: 165,
                lineHeight: 0.9,
                letterSpacing: "4px",
                color: "#FF9F1C",
                textTransform: "uppercase",
                textShadow:
                  "0 0 50px rgba(255,159,28,0.9), 0 0 100px rgba(239,68,68,0.6), 0 10px 30px rgba(0,0,0,0.9)",
                WebkitTextStroke: "4px #000000",
              }}
            >
              13 YEARS
            </div>
            <div
              style={{
                fontFamily: bebasFont,
                fontSize: 48,
                letterSpacing: "8px",
                color: "#E2E8F0",
                textTransform: "uppercase",
                marginTop: 15,
                textShadow: "0 4px 15px rgba(0,0,0,0.9)",
              }}
            >
              A FULL GENERATION GAP
            </div>
          </div>
        </div>
      )}

      {/* Dynamic Captions */}
      <CinematicCaptions segments={captionSegments} />
    </div>
  );
};
