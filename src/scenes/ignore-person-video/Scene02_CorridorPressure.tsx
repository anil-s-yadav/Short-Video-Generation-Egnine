import React from "react";
import { AbsoluteFill, OffthreadVideo, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { SceneStage } from "../../engine";
import { IgnoreSfx } from "./IgnoreSfx";
import { HUD_UI_FONT } from "./fonts";

const SCENE_CLIP = "ignore-person-video/clips/02_corridor_silent_pressure.mp4";
// Power word "नब्बे प्रतिशत" lands right around global frame 611 -> local 256 in 418f scene (> 2.5s rule)
const PUNCH_FRAME = 256;

/**
 * Scene 02 — Silent Corridor Pressure (02_corridor_silent_pressure.mp4, 1.12x)
 * - Instant hard cut from Scene 01 + whoosh SFX
 * - 2.5s rule: instant 110% scale punch-in cut on "नब्बे प्रतिशत" + crimson `90% TRAP` stat pill
 */
export const Scene02_CorridorPressure: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const isPunched = frame >= PUNCH_FRAME;
  const videoScale = isPunched ? 1.10 : 1.0;

  const rel = Math.max(0, frame - PUNCH_FRAME);
  const pop = isPunched
    ? spring({ frame: rel, fps, config: { damping: 14, stiffness: 300, mass: 0.55 } })
    : 0;
  const badgeScale = interpolate(pop, [0, 1], [0.85, 1.0]);

  return (
    <SceneStage
      mode="room"
      driftMode="push-in"
      driftScaleEnd={1.0}
      transitionIn={{ type: "none" }}
      transitionOut={{ type: "none" }}
    >
      <IgnoreSfx file="whoosh.wav" from={0} durationInFrames={18} volume={0.18} />
      <IgnoreSfx file="sub_boom.wav" from={PUNCH_FRAME} durationInFrames={36} volume={0.22} />

      <AbsoluteFill
        style={{
          transform: `scale(${videoScale})`,
          transformOrigin: "center 44%",
        }}
      >
        <OffthreadVideo
          src={staticFile(SCENE_CLIP)}
          muted
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            objectPosition: "center center",
          }}
        />
      </AbsoluteFill>

      {isPunched && (
        <div
          style={{
            position: "absolute",
            top: "18.5%",
            left: 140,
            right: 140,
            display: "flex",
            justifyContent: "center",
            pointerEvents: "none",
            zIndex: 65,
            transform: `scale(${badgeScale.toFixed(4)})`,
          }}
        >
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 12,
              padding: "12px 26px",
              borderRadius: 14,
              backgroundColor: "rgba(12, 10, 14, 0.90)",
              border: "2.5px solid #FF2A2A",
              boxShadow: "0 10px 28px rgba(0, 0, 0, 0.72), 0 0 24px rgba(255, 42, 42, 0.32)",
            }}
          >
            <span
              style={{
                fontFamily: HUD_UI_FONT,
                fontWeight: 900,
                fontSize: 32,
                letterSpacing: "0.06em",
                color: "#FF2A2A",
              }}
            >
              90%
            </span>
            <span
              style={{
                fontFamily: HUD_UI_FONT,
                fontWeight: 900,
                fontSize: 28,
                letterSpacing: "0.08em",
                color: "#FFFFFF",
              }}
            >
              FALL FOR IT
            </span>
          </div>
        </div>
      )}
    </SceneStage>
  );
};
