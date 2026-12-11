import React from "react";
import { AbsoluteFill, OffthreadVideo, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { ImpactFlash, SceneStage } from "../../engine";
import { IgnoreSfx } from "./IgnoreSfx";
import { HUD_UI_FONT } from "./fonts";
import { IGNORE_PERSON_CUES, IGNORE_PERSON_SCENES } from "./timeline";

const SCENE = IGNORE_PERSON_SCENES[5];
const PUNCH_FRAME = IGNORE_PERSON_CUES.scene6PunchLocalFrame;

/**
 * Scene 06 — Calm Phone Facedown (06_calm_phone_facedown.mp4, 1.00x heavy stillness)
 * - Exact Red-to-Gold shift on "बस एक काम करो" with the short's single 0.12s (~7f) white/gold flash
 * - Deeper steady beat drop begins at Scene 06 Frame 0
 * - 2.5s rule: instant 110% scale punch-in cut on power phrase "नॉर्मल मान लो" (frame 191)
 */
export const Scene06_CalmPhoneFacedown: React.FC = () => {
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
      <IgnoreSfx file="whoosh.wav" from={0} durationInFrames={16} volume={0.18} />
      <IgnoreSfx file="chime.wav" from={PUNCH_FRAME} durationInFrames={36} volume={0.18} />

      {/* Single 0.12s (7 frames @ 60fps) white/gold flash marking the Red-to-Gold shift */}
      <ImpactFlash atFrame={0} durationFrames={7} color="#FFE9A3" peakOpacity={0.55} />

      <AbsoluteFill
        style={{
          transform: `scale(${videoScale})`,
          transformOrigin: "center 48%",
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
              backgroundColor: "rgba(12, 12, 14, 0.90)",
              border: "2.5px solid #FFD700",
              boxShadow: "0 10px 28px rgba(0, 0, 0, 0.72), 0 0 24px rgba(255, 215, 0, 0.35)",
            }}
          >
            <span
              style={{
                width: 12,
                height: 12,
                borderRadius: "50%",
                backgroundColor: "#FFD700",
                boxShadow: "0 0 10px #FFD700",
              }}
            />
            <span
              style={{
                fontFamily: HUD_UI_FONT,
                fontWeight: 900,
                fontSize: 28,
                letterSpacing: "0.08em",
                color: "#FFD700",
              }}
            >
              POWER SHIFT
            </span>
          </div>
        </div>
      )}
    </SceneStage>
  );
};
