import React from "react";
import { AbsoluteFill, OffthreadVideo, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { ImpactFlash, SceneStage } from "../../engine";
import { RvSfx } from "./RvSfx";
import { HUD_UI_FONT } from "./fonts";
import { RV_CUES, RV_SCENES } from "./timeline";

const SCENE = RV_SCENES[8];
const FAIL_FRAME = RV_CUES.scene9FailLocalFrame; // right on "फेल हो जाएगी"

/**
 * Scene 09 — Big Favor Fail Trap (09_big_favor_fail_trap.mp4, 1.15x)
 * - 2D Overlay #4: Crisp red FAIL ❌ stamp slam + deterministic 3-frame ±12px camera shake
 *   + 110% instant punch-in + fail_slam.wav on "फेल हो जाएगी".
 */
export const Scene09_BigFavorFailTrap: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const isFailed = frame >= FAIL_FRAME;
  // Tight upper-body crop (1.68 -> 1.76 at transformOrigin y=1%) hides lower-body stance jump & pelvic rings completely
  const videoScale = isFailed ? 1.76 : 1.68;

  // Crisp deterministic 3-frame camera shake (±12px) on "फेल हो जाएगी"
  const shakeRel = frame - FAIL_FRAME;
  let shakeX = 0;
  let shakeY = 0;
  if (shakeRel === 0) {
    shakeX = 12;
    shakeY = -9;
  } else if (shakeRel === 1) {
    shakeX = -12;
    shakeY = 12;
  } else if (shakeRel === 2) {
    shakeX = 9;
    shakeY = -10;
  }

  const stampRel = Math.max(0, frame - FAIL_FRAME);
  const slamSpring = isFailed
    ? spring({ frame: stampRel, fps, config: { damping: 11, stiffness: 360, mass: 0.45 } })
    : 0;
  const stampScale = interpolate(slamSpring, [0, 1], [1.65, 1.0]);

  return (
    <SceneStage mode="room" driftMode="push-in" driftScaleEnd={1.0} transitionIn={{ type: "none" }} transitionOut={{ type: "none" }}>
      <RvSfx file="whoosh.wav" from={0} durationInFrames={16} volume={0.15} />
      <RvSfx file="fail_slam.wav" from={FAIL_FRAME} durationInFrames={36} volume={0.28} />

      <AbsoluteFill
        style={{
          transform: `translate(${shakeX}px, ${shakeY}px) scale(${videoScale})`,
          transformOrigin: "center 1%",
        }}
      >
        <OffthreadVideo
          src={staticFile(SCENE.clip)}
          muted
          style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "center center" }}
        />
      </AbsoluteFill>

      <ImpactFlash atFrame={FAIL_FRAME} durationFrames={3} color="#FF2A2A" peakOpacity={0.24} />

      {/* Crisp rotated Red FAIL ❌ Stamp inside safe zone */}
      {isFailed && (
        <div
          style={{
            position: "absolute",
            top: "18.8%",
            left: 140,
            right: 140,
            display: "flex",
            justifyContent: "center",
            pointerEvents: "none",
            zIndex: 74,
            transform: `rotate(-7deg) scale(${stampScale.toFixed(4)})`,
          }}
        >
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 14,
              padding: "14px 36px",
              borderRadius: 16,
              backgroundColor: "rgba(18, 6, 8, 0.92)",
              border: "4.5px solid #FF2A2A",
              boxShadow: "0 12px 34px rgba(0, 0, 0, 0.88), 0 0 36px rgba(255, 42, 42, 0.55)",
            }}
          >
            <span
              style={{
                fontFamily: HUD_UI_FONT,
                fontWeight: 900,
                fontSize: 54,
                letterSpacing: "0.08em",
                color: "#FF2A2A",
                textShadow: "0 2px 10px rgba(0, 0, 0, 0.9)",
              }}
            >
              FAIL ❌
            </span>
          </div>
        </div>
      )}
    </SceneStage>
  );
};
