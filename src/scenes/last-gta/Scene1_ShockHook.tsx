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
import { antonFont, bebasFont } from "./fonts";
import { CinematicCaptions, CinematicOverlays } from "./common/CinematicOverlays";

export const Scene1_ShockHook: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // 1. Camera continuous push-in zoom
  const brollZoom = interpolate(frame, [0, 115], [1.16, 1.28], {
    extrapolateRight: "clamp",
  });

  // 2. 3-Frame Micro-Shake on impact at frame 35
  const impactFrame = 35;
  let shakeX = 0;
  let shakeY = 0;
  if (frame === impactFrame) {
    shakeX = 14;
    shakeY = -10;
  } else if (frame === impactFrame + 1) {
    shakeX = -10;
    shakeY = 8;
  } else if (frame === impactFrame + 2) {
    shakeX = 6;
    shakeY = -4;
  } else if (frame === impactFrame + 3) {
    shakeX = -2;
    shakeY = 2;
  }

  // 3. Kinetic Title "GTA VI" Spring Entry
  const titleSpring = spring({
    frame,
    fps,
    config: { damping: 12, stiffness: 140, mass: 0.8 },
  });
  const titleScale = interpolate(titleSpring, [0, 1], [0.6, 1.0]);
  const titleOpacity = interpolate(frame, [0, 12], [0, 1], {
    extrapolateRight: "clamp",
  });

  // 4. Crimson Rubber Stamp Slamming Down
  const stampSpring = spring({
    frame: frame - impactFrame,
    fps,
    config: { damping: 10, stiffness: 180, mass: 0.7 },
  });
  const stampScale = interpolate(stampSpring, [0, 1], [2.8, 1.0]);
  const stampOpacity = frame >= impactFrame ? interpolate(stampSpring, [0, 0.4, 1], [0, 0.9, 1]) : 0;
  const stampRotate = -8;

  const captionSegments = [
    { text: "GTA 6 COULD BE", startFrame: 0, endFrame: 55 },
    { text: "THE LAST GTA YOU EVER PLAY", startFrame: 55, endFrame: 115 },
  ];

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        backgroundColor: "#000000",
        position: "relative",
        overflow: "hidden",
        transform: `translate(${shakeX}px, ${shakeY}px)`,
      }}
    >
      {/* Sound Effect on Stamp Impact */}
      {frame >= impactFrame && (
        <Audio
          src={staticFile("sfx/stamp.mp3")}
          volume={0.65}
          startFrom={0}
        />
      )}

      {/* Full-Bleed B-Roll with Object Cover and Zoom (Shifted to crop ESRB corner watermark) */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          transform: `translate(4%, -4%) scale(${brollZoom})`,
          transformOrigin: "center center",
          filter: "contrast(1.18) saturate(1.22) brightness(0.85)",
        }}
      >
        <OffthreadVideo
          src={staticFile("last-gta/grand-theft-auto-vi-an-extended-look-now-playing-1920-ytshorts.savetube.me.mp4")}
          startFrom={0}
          volume={0}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
          }}
        />
      </div>

      {/* Cinematic Color Grading & Overlays */}
      <CinematicOverlays totalFrames={1812} currentGlobalFrame={frame} />

      {/* Foreground Kinetic Typography */}
      <div
        style={{
          position: "absolute",
          top: 360,
          left: 0,
          right: 0,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          zIndex: 35,
          pointerEvents: "none",
        }}
      >
        {/* Glowing Metallic "GTA VI" */}
        <div
          style={{
            fontFamily: antonFont,
            fontSize: 180,
            lineHeight: 0.9,
            letterSpacing: "4px",
            color: "#FFFFFF",
            textTransform: "uppercase",
            transform: `scale(${titleScale})`,
            opacity: titleOpacity,
            textShadow:
              "0 0 40px rgba(255, 0, 128, 0.6), 0 0 80px rgba(0, 240, 255, 0.4), 0 10px 30px rgba(0,0,0,0.9)",
            WebkitTextStroke: "4px rgba(0, 0, 0, 0.8)",
            textAlign: "center",
          }}
        >
          GTA VI
        </div>

        {/* Slamming Crimson Rubber Stamp */}
        {frame >= impactFrame && (
          <div
            style={{
              marginTop: 30,
              transform: `scale(${stampScale}) rotate(${stampRotate}deg)`,
              opacity: stampOpacity,
              border: "8px solid #EF4444",
              borderRadius: 16,
              padding: "14px 44px",
              backgroundColor: "rgba(185, 28, 28, 0.4)",
              backdropFilter: "blur(6px)",
              boxShadow:
                "0 0 50px rgba(239, 68, 68, 0.8), inset 0 0 25px rgba(239, 68, 68, 0.6), 0 20px 40px rgba(0,0,0,0.9)",
            }}
          >
            <span
              style={{
                fontFamily: bebasFont,
                fontSize: 88,
                letterSpacing: "8px",
                color: "#FEE2E2",
                fontWeight: 900,
                textTransform: "uppercase",
                textShadow: "0 0 30px #EF4444, 0 4px 10px rgba(0,0,0,0.9)",
              }}
            >
              THE LAST GTA?
            </span>
          </div>
        )}
      </div>

      {/* Dynamic English Captions */}
      <CinematicCaptions segments={captionSegments} />
    </div>
  );
};
