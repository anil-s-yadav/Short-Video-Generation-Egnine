import React from "react";
import { AbsoluteFill, OffthreadVideo, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { SceneStage } from "../../engine";
import { IgnoreSfx } from "./IgnoreSfx";
import { HUD_UI_FONT } from "./fonts";
import { IGNORE_PERSON_CUES, IGNORE_PERSON_SCENES } from "./timeline";

const SCENE = IGNORE_PERSON_SCENES[7];
const PUNCH_FRAME = IGNORE_PERSON_CUES.scene8PunchLocalFrame; // right on "बेचैन"

/**
 * Scene 08 — Role Reversal Anxiety (08_role_reversal_anxiety.mp4, 1.22x nervous pace)
 * - Mood reverses sharply back onto the other person panicking over silence
 * - 2.5s rule: instant 110% scale punch-in cut right on "बेचैन" + crimson reversal badge
 */
export const Scene08_RoleReversal: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const isPunched = frame >= PUNCH_FRAME;
  const videoScale = isPunched ? 1.10 : 1.0;

  const rel = Math.max(0, frame - PUNCH_FRAME);
  const pop = isPunched
    ? spring({ frame: rel, fps, config: { damping: 14, stiffness: 320, mass: 0.55 } })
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
      <IgnoreSfx file="whoosh.wav" from={0} durationInFrames={14} volume={0.16} />
      <IgnoreSfx file="tension_pulse.wav" from={IGNORE_PERSON_CUES.scene8TensionWordFrame} durationInFrames={36} volume={0.18} />
      <IgnoreSfx file="sub_boom.wav" from={PUNCH_FRAME} durationInFrames={36} volume={0.22} />

      <AbsoluteFill
        style={{
          transform: `scale(${videoScale})`,
          transformOrigin: "center 42%",
        }}
      >
        <OffthreadVideo
          src={staticFile(SCENE.clip)}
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
            top: "18.2%",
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
              borderRadius: 999,
              backgroundColor: "rgba(12, 10, 14, 0.90)",
              border: "2.5px solid #FF2A2A",
              boxShadow: "0 10px 28px rgba(0, 0, 0, 0.72), 0 0 24px rgba(255, 42, 42, 0.35)",
            }}
          >
            <span
              style={{
                width: 12,
                height: 12,
                borderRadius: "50%",
                backgroundColor: "#FF2A2A",
                boxShadow: "0 0 10px #FF2A2A",
              }}
            />
            <span
              style={{
                fontFamily: HUD_UI_FONT,
                fontWeight: 900,
                fontSize: 28,
                letterSpacing: "0.08em",
                color: "#FFFFFF",
              }}
            >
              TABLES TURNED
            </span>
          </div>
        </div>
      )}
    </SceneStage>
  );
};
