import React from "react";
import { AbsoluteFill, OffthreadVideo, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { SceneStage } from "../../engine";
import { RvSfx } from "./RvSfx";
import { HUD_UI_FONT } from "./fonts";
import { RV_CUES, RV_SCENES } from "./timeline";

const SCENE = RV_SCENES[9];
const PUNCH_FRAME = RV_CUES.scene10PunchLocalFrame; // right on "सलाह या उनकी राय"

/**
 * Scene 10 — Small Advice Key (10_small_advice_key.mp4, 1.18x)
 * - Crisp hard cut + subtle white/gold SMALL ASK badge & 110% instant push on "सलाह या उनकी राय".
 */
export const Scene10_SmallAdviceKey: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const isPunched = frame >= PUNCH_FRAME;
  const videoScale = isPunched ? 1.10 : 1.0;

  const rel = Math.max(0, frame - PUNCH_FRAME);
  const pop = isPunched
    ? spring({ frame: rel, fps, config: { damping: 14, stiffness: 320, mass: 0.5 } })
    : 0;
  const badgeScale = interpolate(pop, [0, 1], [0.85, 1.0]);

  return (
    <SceneStage mode="room" driftMode="push-in" driftScaleEnd={1.0} transitionIn={{ type: "none" }} transitionOut={{ type: "none" }}>
      <RvSfx file="whoosh.wav" from={0} durationInFrames={16} volume={0.15} />
      <RvSfx file="chime.wav" from={PUNCH_FRAME} durationInFrames={36} volume={0.20} />

      <AbsoluteFill style={{ transform: `scale(${videoScale})`, transformOrigin: "center 40%" }}>
        <OffthreadVideo
          src={staticFile(SCENE.clip)}
          muted
          style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "center center" }}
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
            zIndex: 66,
            transform: `scale(${badgeScale.toFixed(4)})`,
          }}
        >
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 10,
              padding: "10px 26px",
              borderRadius: 999,
              backgroundColor: "rgba(12, 12, 14, 0.90)",
              border: "2.5px solid #FFD700",
              boxShadow: "0 10px 26px rgba(0, 0, 0, 0.78), 0 0 22px rgba(255, 215, 0, 0.35)",
            }}
          >
            <span
              style={{
                fontFamily: HUD_UI_FONT,
                fontWeight: 900,
                fontSize: 30,
                letterSpacing: "0.08em",
                color: "#FFD700",
              }}
            >
              🗝️ SMALL ASK
            </span>
          </div>
        </div>
      )}
    </SceneStage>
  );
};
