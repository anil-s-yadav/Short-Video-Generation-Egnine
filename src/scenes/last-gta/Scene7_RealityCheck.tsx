import React from "react";
import {
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { OffthreadVideo } from "remotion";
import { antonFont, bebasFont, montserratFont } from "./fonts";
import { CinematicCaptions, CinematicOverlays } from "./common/CinematicOverlays";

export const Scene7_RealityCheck: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // The final 55 frames (330 to 385) punch-zoom into Vice City skyline for the seamless loop
  const isLoopPunch = frame >= 330;
  const loopPunchZoom = interpolate(frame, [330, 385], [1.22, 1.55], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Timing: 
  // 0 to 180 (0:48–0:53): Prominent UNCONFIRMED THEORY badge
  // 185 to 330 (~0:54–0:58): Snap in A vs B split choice
  const isBadgePhase = frame < 185;
  const isSplitPhase = frame >= 185 && frame < 330;

  // Split card spring pop-in starting at frame 185 (~0:54)
  const splitSpring = spring({
    frame: frame - 185,
    fps,
    config: { damping: 12, stiffness: 170 },
  });
  const splitScale = interpolate(splitSpring, [0, 1], [0.75, 1.0]);

  // Badge spring pop-in starting at frame 10
  const badgeSpring = spring({
    frame: frame - 10,
    fps,
    config: { damping: 13, stiffness: 160 },
  });
  const badgeScale = interpolate(badgeSpring, [0, 1], [0.7, 1.0]);

  const captionSegments = [
    { text: "ROCKSTAR HASN'T CONFIRMED IT—", startFrame: 0, endFrame: 80 },
    { text: "BUT FOR BUSINESS, IT'S A GAME-CHANGER.", startFrame: 80, endFrame: 180 },
    { text: "NEXT TIME SOMEONE ASKS ABOUT GTA 7,", startFrame: 180, endFrame: 280 },
    { text: "JUST TELL THEM...", startFrame: 280, endFrame: 385 },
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
      {/* NORMAL SPLIT B-ROLL (frames 0 to 330) — Pure Action Gameplay (Zero Trailer End-Cards) */}
      {!isLoopPunch && (
        <div style={{ position: "absolute", inset: 0 }}>
          {/* Top Half Video: Tactical Rifle Operator (Clip 2 startFrom={120}) */}
          <div
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              right: 0,
              height: "50%",
              overflow: "hidden",
              borderBottom: "4px solid #F43F5E",
            }}
          >
            <OffthreadVideo
              src={staticFile("last-gta/gta-6-trailer-3-1920-ytshorts.savetube.me.mp4")}
              startFrom={120}
              volume={0}
              style={{
                width: "100%",
                height: "200%",
                objectFit: "cover",
                transform: "translateY(-15%) scale(1.15)",
                filter: "contrast(1.22) brightness(0.7)",
              }}
            />
          </div>

          {/* Bottom Half Video: Neon Freedom Car (Clip 2 startFrom={0}) */}
          <div
            style={{
              position: "absolute",
              bottom: 0,
              left: 0,
              right: 0,
              height: "50%",
              overflow: "hidden",
            }}
          >
            <OffthreadVideo
              src={staticFile("last-gta/gta-6-trailer-3-1920-ytshorts.savetube.me.mp4")}
              startFrom={0}
              volume={0}
              style={{
                width: "100%",
                height: "200%",
                objectFit: "cover",
                transform: "translateY(-35%) scale(1.15)",
                filter: "contrast(1.22) brightness(0.72)",
              }}
            />
          </div>
        </div>
      )}

      {/* FINAL PUNCH-ZOOM PHASE (frames 330 to 385) — Pure Vice City Skyline (Zero Watermark) */}
      {isLoopPunch && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            transform: `translate(4%, -4%) scale(${loopPunchZoom})`,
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
      )}

      <CinematicOverlays totalFrames={1812} currentGlobalFrame={1427 + frame} />

      {/* PHASE 1 (0:48–0:53, frames 0 to 184): Prominent UNCONFIRMED THEORY Badge */}
      {isBadgePhase && (
        <div
          style={{
            position: "absolute",
            top: 400,
            left: 0,
            right: 0,
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            zIndex: 38,
            transform: `scale(${badgeScale})`,
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 18,
              backgroundColor: "rgba(15, 23, 42, 0.92)",
              border: "3.5px solid #F59E0B",
              borderRadius: 40,
              padding: "18px 48px",
              boxShadow:
                "0 0 55px rgba(245, 158, 11, 0.75), 0 20px 45px rgba(0,0,0,0.95)",
            }}
          >
            <div
              style={{
                width: 20,
                height: 20,
                borderRadius: "50%",
                backgroundColor: "#F59E0B",
                boxShadow: "0 0 20px #F59E0B",
              }}
            />
            <span
              style={{
                fontFamily: antonFont,
                fontSize: 54,
                letterSpacing: "4px",
                color: "#FFFFFF",
                textTransform: "uppercase",
                textShadow: "0 0 25px rgba(245,158,11,0.85)",
              }}
            >
              UNCONFIRMED THEORY
            </span>
          </div>
        </div>
      )}

      {/* PHASE 2 (~0:54–0:58, frames 185 to 330): Snap in A vs B Split Cards */}
      {isSplitPhase && (
        <div
          style={{
            position: "absolute",
            top: 340,
            left: 50,
            right: 50,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 16,
            zIndex: 38,
            transform: `scale(${splitScale})`,
          }}
        >
          {/* Option A */}
          <div
            style={{
              width: "100%",
              backgroundColor: "rgba(220, 38, 38, 0.38)",
              backdropFilter: "blur(8px)",
              border: "3px solid #EF4444",
              borderRadius: 18,
              padding: "18px 30px",
              textAlign: "center",
              boxShadow: "0 0 35px rgba(239, 68, 68, 0.6)",
            }}
          >
            <div
              style={{
                fontFamily: antonFont,
                fontSize: 54,
                letterSpacing: "3px",
                color: "#FFFFFF",
                textTransform: "uppercase",
                textShadow: "0 0 20px #EF4444",
              }}
            >
              A · WAIT FOR GTA 7 (2040)
            </div>
          </div>

          {/* VS Divider */}
          <div
            style={{
              fontFamily: bebasFont,
              fontSize: 38,
              letterSpacing: "4px",
              color: "#06B6D4",
              textShadow: "0 0 15px #06B6D4",
            }}
          >
            — OR —
          </div>

          {/* Option B */}
          <div
            style={{
              width: "100%",
              backgroundColor: "rgba(234, 179, 8, 0.38)",
              backdropFilter: "blur(8px)",
              border: "3px solid #EAB308",
              borderRadius: 18,
              padding: "18px 30px",
              textAlign: "center",
              boxShadow: "0 0 35px rgba(234, 179, 8, 0.6)",
            }}
          >
            <div
              style={{
                fontFamily: antonFont,
                fontSize: 54,
                letterSpacing: "3px",
                color: "#FFFFFF",
                textTransform: "uppercase",
                textShadow: "0 0 20px #EAB308",
              }}
            >
              B · GTA 6 FOREVER EXPANSION
            </div>
          </div>

          {/* Subtle Call To Action */}
          <div
            style={{
              marginTop: 10,
              fontFamily: bebasFont,
              fontSize: 42,
              letterSpacing: "4px",
              color: "#F8FAFC",
              textTransform: "uppercase",
              textShadow: "0 2px 10px rgba(0,0,0,0.9)",
            }}
          >
            COMMENT A OR B 👇
          </div>
        </div>
      )}

      {/* Dynamic Captions */}
      <CinematicCaptions segments={captionSegments} />
    </div>
  );
};
