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

export const Scene6_ExpandingWorld: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Radar ring pulsing
  const pulse1 = (frame % 60) / 60;
  const pulse2 = ((frame + 30) % 60) / 60;
  const radarAngle = (frame * 3.5) % 360;

  // Callouts spring reveals
  const callout1Spring = spring({
    frame: frame - 40,
    fps,
    config: { damping: 12, stiffness: 150 },
  });
  const callout2Spring = spring({
    frame: frame - 120,
    fps,
    config: { damping: 12, stiffness: 150 },
  });
  const callout3Spring = spring({
    frame: frame - 200,
    fps,
    config: { damping: 12, stiffness: 150 },
  });

  // Camera zoom
  const brollZoom = interpolate(frame, [0, 360], [1.14, 1.3]);

  const captionSegments = [
    { text: "IMAGINE GTA 6 BECOMING", startFrame: 0, endFrame: 90 },
    { text: "AN EVER-EXPANDING WORLD—", startFrame: 90, endFrame: 180 },
    { text: "ADDING NEW CITIES, MISSIONS,", startFrame: 180, endFrame: 270 },
    { text: "AND MAPS EVERY SINGLE YEAR.", startFrame: 270, endFrame: 360 },
  ];

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        backgroundColor: "#050B14",
        position: "relative",
        overflow: "hidden",
      }}
    >
      {/* Multi-Angle Pure Action B-Roll (Zero Trailer End-Cards) */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          transform: `scale(${brollZoom})`,
          filter: "contrast(1.2) brightness(0.68) saturate(1.25)",
        }}
      >
        {/* Angle 1 (frames 0-120): Downtown Parachute Aerial (5.0s - 9.0s safe window) */}
        {frame < 120 && (
          <OffthreadVideo
            src={staticFile("last-gta/grand-theft-auto-vi-an-extended-look-now-playing-1920-ytshorts.savetube.me.mp4")}
            startFrom={150}
            volume={0}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
            }}
          />
        )}

        {/* Angle 2 (frames 120-240): High-Speed Everglades Airboat (Cropped ESRB) */}
        {frame >= 120 && frame < 240 && (
          <div style={{ width: "100%", height: "100%", transform: "translate(4%, -4%) scale(1.15)" }}>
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
        )}

        {/* Angle 3 (frames 240-360): Vice City Neon Night Lights */}
        {frame >= 240 && (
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
        )}
      </div>

      <CinematicOverlays totalFrames={1812} currentGlobalFrame={1067 + frame} />

      {/* Futuristic Radar Sonar Screen Center */}
      <div
        style={{
          position: "absolute",
          top: "40%",
          left: "50%",
          transform: "translate(-50%, -50%)",
          width: 600,
          height: 600,
          pointerEvents: "none",
          zIndex: 32,
        }}
      >
        {/* Expanding Ring 1 */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            borderRadius: "50%",
            border: "2px solid #06B6D4",
            transform: `scale(${pulse1 * 1.6 + 0.2})`,
            opacity: 1 - pulse1,
            boxShadow: "0 0 20px #06B6D4",
          }}
        />
        {/* Expanding Ring 2 */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            borderRadius: "50%",
            border: "2px solid #38BDF8",
            transform: `scale(${pulse2 * 1.6 + 0.2})`,
            opacity: 1 - pulse2,
            boxShadow: "0 0 20px #38BDF8",
          }}
        />
        {/* Rotating Radar Sweep Beam */}
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            width: "100%",
            height: "100%",
            borderRadius: "50%",
            background: `conic-gradient(from ${radarAngle}deg at 50% 50%, rgba(6,182,212,0.3) 0deg, transparent 60deg, transparent 360deg)`,
          }}
        />
        {/* Center Crosshairs */}
        <div
          style={{
            position: "absolute",
            top: "50%",
            left: "50%",
            transform: "translate(-50%, -50%)",
            width: 16,
            height: 16,
            borderRadius: "50%",
            backgroundColor: "#06B6D4",
            boxShadow: "0 0 15px #06B6D4",
          }}
        />
      </div>

      {/* Holographic HUD Callout 1: + NEW CITIES */}
      {frame >= 40 && (
        <div
          style={{
            position: "absolute",
            top: 360,
            left: 80,
            display: "flex",
            alignItems: "center",
            gap: 16,
            transform: `scale(${interpolate(callout1Spring, [0, 1], [0.7, 1])})`,
            opacity: interpolate(callout1Spring, [0, 1], [0, 1]),
            zIndex: 36,
          }}
        >
          <div
            style={{
              width: 14,
              height: 14,
              borderRadius: "50%",
              backgroundColor: "#38BDF8",
              boxShadow: "0 0 15px #38BDF8",
            }}
          />
          <div
            style={{
              backgroundColor: "rgba(8, 47, 73, 0.85)",
              border: "2px solid #38BDF8",
              borderRadius: 12,
              padding: "10px 24px",
              boxShadow: "0 0 25px rgba(56,189,248,0.5)",
            }}
          >
            <span
              style={{
                fontFamily: antonFont,
                fontSize: 48,
                letterSpacing: "3px",
                color: "#FFFFFF",
              }}
            >
              + NEW CITIES
            </span>
          </div>
        </div>
      )}

      {/* Holographic HUD Callout 2: + NEW MISSIONS */}
      {frame >= 120 && (
        <div
          style={{
            position: "absolute",
            top: 520,
            right: 80,
            display: "flex",
            alignItems: "center",
            gap: 16,
            transform: `scale(${interpolate(callout2Spring, [0, 1], [0.7, 1])})`,
            opacity: interpolate(callout2Spring, [0, 1], [0, 1]),
            zIndex: 36,
          }}
        >
          <div
            style={{
              backgroundColor: "rgba(76, 29, 149, 0.85)",
              border: "2px solid #C084FC",
              borderRadius: 12,
              padding: "10px 24px",
              boxShadow: "0 0 25px rgba(192,132,252,0.5)",
            }}
          >
            <span
              style={{
                fontFamily: antonFont,
                fontSize: 48,
                letterSpacing: "3px",
                color: "#FFFFFF",
              }}
            >
              + NEW HEISTS
            </span>
          </div>
          <div
            style={{
              width: 14,
              height: 14,
              borderRadius: "50%",
              backgroundColor: "#C084FC",
              boxShadow: "0 0 15px #C084FC",
            }}
          />
        </div>
      )}

      {/* Holographic HUD Callout 3: + EXPANDING MAPS */}
      {frame >= 200 && (
        <div
          style={{
            position: "absolute",
            top: 680,
            left: 100,
            display: "flex",
            alignItems: "center",
            gap: 16,
            transform: `scale(${interpolate(callout3Spring, [0, 1], [0.7, 1])})`,
            opacity: interpolate(callout3Spring, [0, 1], [0, 1]),
            zIndex: 36,
          }}
        >
          <div
            style={{
              width: 14,
              height: 14,
              borderRadius: "50%",
              backgroundColor: "#34D399",
              boxShadow: "0 0 15px #34D399",
            }}
          />
          <div
            style={{
              backgroundColor: "rgba(6, 78, 59, 0.85)",
              border: "2px solid #34D399",
              borderRadius: 12,
              padding: "10px 24px",
              boxShadow: "0 0 25px rgba(52,211,153,0.5)",
            }}
          >
            <span
              style={{
                fontFamily: antonFont,
                fontSize: 48,
                letterSpacing: "3px",
                color: "#FFFFFF",
              }}
            >
              + EXPANDING MAPS
            </span>
          </div>
        </div>
      )}

      {/* Dynamic Captions */}
      <CinematicCaptions segments={captionSegments} />
    </div>
  );
};
