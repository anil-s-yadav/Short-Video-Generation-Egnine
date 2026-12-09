import React from "react";
import {
  AbsoluteFill,
  Easing,
  OffthreadVideo,
  interpolate,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { FocalSpotlight, ImpactFlash, PunchZoom, SceneStage } from "../../engine";
import { FraudSfx } from "./FraudSfx";
import { HUD_UI_FONT } from "./fonts";
import { FRAUD_CALL_CUES, FRAUD_CALL_SCENES } from "./timeline";

const SCENE = FRAUD_CALL_SCENES[4];
const ACTIVE_FRAME = FRAUD_CALL_CUES.scene5ActiveLocalFrame;
const SLAM_IMPACT = ACTIVE_FRAME + 3; // aligns stamp thud with radar_stamp.wav (0.13s after ping)

/**
 * Scene 05 — Active Lock ("जैसे ही वह आपकी आवाज़ सुनता है, सिस्टम आपके नंबर को 'एक्टिव' मार्क कर देता है")
 * - Right on "एक्टिव": slam rotated (-6deg) crimson-gold stamp `ACTIVE ✓` at upper third (y: 22%)
 * - 4-frame ±5px camera shake + radar_stamp.wav (vol 0.26)
 */
export const Scene05_ActiveLock: React.FC = () => {
  const frame = useCurrentFrame();
  const showStamp = frame >= ACTIVE_FRAME;
  const rel = Math.max(0, frame - ACTIVE_FRAME);

  const stampScale = showStamp
    ? interpolate(rel, [0, 5], [2.15, 1.0], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
        easing: Easing.out(Easing.cubic),
      })
    : 1;
  const stampOpacity = showStamp
    ? interpolate(rel, [0, 2], [0, 1], { extrapolateRight: "clamp" })
    : 0;

  return (
    <SceneStage
      mode="room"
      driftMode="push-in"
      driftScaleEnd={1.0}
      shakeAtFrame={[{ frame: SLAM_IMPACT, intensity: 5, durationFrames: 4 }]}
      transitionIn={{ type: "none" }}
      transitionOut={{ type: "none" }}
    >
      <FraudSfx file="whoosh.wav" from={0} durationInFrames={10} volume={0.15} />
      <FraudSfx
        file="radar_stamp.wav"
        from={Math.max(0, ACTIVE_FRAME - 1)}
        durationInFrames={18}
        volume={0.26}
      />

      <ImpactFlash atFrame={SLAM_IMPACT} durationFrames={6} color="#FACC15" peakOpacity={0.28} />

      <AbsoluteFill>
        <PunchZoom
          transformOrigin="center 42%"
          keyframes={[
            { frame: 0, scale: 1.07 },
            { frame: SCENE.durationFrames - 1, scale: 1.12 },
          ]}
        >
          <OffthreadVideo
            src={staticFile(SCENE.clip)}
            muted
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
            }}
          />
        </PunchZoom>
        <FocalSpotlight innerRadiusPct={40} edgeOpacity={0.56} tintColor="18, 10, 6" />
      </AbsoluteFill>

      {/* Crimson-gold rotated (-6deg) rectangular stamp badge `ACTIVE ✓` at y: 22% */}
      {showStamp && (
        <div
          style={{
            position: "absolute",
            top: "21%",
            left: 140,
            right: 140,
            display: "flex",
            justifyContent: "center",
            zIndex: 65,
            pointerEvents: "none",
            opacity: stampOpacity,
            transform: `rotate(-6deg) scale(${stampScale.toFixed(4)})`,
          }}
        >
          <div
            style={{
              backgroundColor: "rgba(10, 14, 22, 0.90)",
              border: "5px solid #FF3B30",
              outline: "2.5px dashed #FACC15",
              outlineOffset: -10,
              borderRadius: 12,
              padding: "14px 40px",
              boxShadow:
                "0 16px 36px rgba(0, 0, 0, 0.85), 0 0 30px rgba(255, 59, 48, 0.55)",
            }}
          >
            <span
              style={{
                fontFamily: HUD_UI_FONT,
                fontWeight: 900,
                fontSize: 64,
                letterSpacing: "3px",
                color: "#FFFFFF",
                whiteSpace: "nowrap",
              }}
            >
              ACTIVE <span style={{ color: "#FACC15" }}>✓</span>
            </span>
          </div>
        </div>
      )}
    </SceneStage>
  );
};
