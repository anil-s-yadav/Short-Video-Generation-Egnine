import React from "react";
import { AbsoluteFill, Easing, OffthreadVideo, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { SceneStage } from "../../engine";
import { IgnoreSfx } from "./IgnoreSfx";
import { HUD_UI_FONT } from "./fonts";
import { IGNORE_PERSON_CUES, IGNORE_PERSON_SCENES } from "./timeline";

const SCENE = IGNORE_PERSON_SCENES[4];
const BLOCK_CARD_IN = 42; // on "गुस्सा या सीधा ब्लॉक?"
const SLAM_FRAME = IGNORE_PERSON_CUES.scene5BlockSlamLocalFrame; // on exact syllable "बिल्कुल नहीं"

/**
 * Scene 05 — Anger / Block Trap (05_anger_block_trap.mp4, 1.24x anxious energy)
 * - Sleek dark BLOCK button pops cleanly during "गुस्सा या सीधा ब्लॉक?"
 * - On "बिल्कुल नहीं": bold red X slams onto BLOCK card + 3-frame ±12px camera shake + heavy thud SFX + instant 110% punch-in cut
 */
export const Scene05_AngerBlockTrap: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const isPunched = frame >= SLAM_FRAME;
  const videoScale = isPunched ? 1.10 : 1.0;

  // Deterministic exact 3-frame ±12px camera shake right on "बिल्कुल नहीं"
  let shakeX = 0;
  let shakeY = 0;
  if (frame === SLAM_FRAME) {
    shakeX = 12;
    shakeY = -9;
  } else if (frame === SLAM_FRAME + 1) {
    shakeX = -12;
    shakeY = 12;
  } else if (frame === SLAM_FRAME + 2) {
    shakeX = 9;
    shakeY = -10;
  }

  const showBlock = frame >= BLOCK_CARD_IN;
  const blockRel = Math.max(0, frame - BLOCK_CARD_IN);
  const blockPop = showBlock
    ? spring({ frame: blockRel, fps, config: { damping: 14, stiffness: 300, mass: 0.5 } })
    : 0;
  const blockScale = interpolate(blockPop, [0, 1], [0.8, 1.0]);

  const showX = frame >= SLAM_FRAME;
  const xRel = Math.max(0, frame - SLAM_FRAME);
  const xScale = showX
    ? interpolate(xRel, [0, 4], [2.4, 1.0], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
        easing: Easing.out(Easing.cubic),
      })
    : 1;

  return (
    <SceneStage
      mode="room"
      driftMode="push-in"
      driftScaleEnd={1.0}
      transitionIn={{ type: "none" }}
      transitionOut={{ type: "none" }}
    >
      <IgnoreSfx file="whoosh.wav" from={0} durationInFrames={14} volume={0.16} />
      <IgnoreSfx file="tension_pulse.wav" from={0} durationInFrames={28} volume={0.22} />
      <IgnoreSfx file="pop.mp3" from={BLOCK_CARD_IN} durationInFrames={16} volume={0.20} />
      <IgnoreSfx file="door-slam.mp3" from={SLAM_FRAME} durationInFrames={36} volume={0.26} />

      <AbsoluteFill
        style={{
          transform: `translate(${shakeX}px, ${shakeY}px) scale(${videoScale})`,
          transformOrigin: "center 40%",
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

      {/* Sleek dark BLOCK UI button slammed by bold red X inside top mobile safe zone */}
      {showBlock && (
        <div
          style={{
            position: "absolute",
            top: "18.8%",
            left: 140,
            right: 140,
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            zIndex: 70,
            pointerEvents: "none",
            transform: `translate(${Math.round(shakeX * 0.5)}px, ${Math.round(shakeY * 0.5)}px) scale(${blockScale.toFixed(4)})`,
          }}
        >
          <div style={{ position: "relative", display: "inline-flex", alignItems: "center", justifyContent: "center" }}>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 14,
                padding: "18px 46px",
                borderRadius: 18,
                backgroundColor: "rgba(14, 16, 22, 0.94)",
                border: `3px solid ${showX ? "#FF2A2A" : "rgba(255, 42, 42, 0.65)"}`,
                boxShadow: "0 14px 34px rgba(0, 0, 0, 0.78), 0 0 26px rgba(255, 42, 42, 0.25)",
              }}
            >
              <span
                style={{
                  width: 14,
                  height: 14,
                  borderRadius: "50%",
                  backgroundColor: "#FF2A2A",
                }}
              />
              <span
                style={{
                  fontFamily: HUD_UI_FONT,
                  fontWeight: 900,
                  fontSize: 40,
                  letterSpacing: "0.20em",
                  color: "#FFFFFF",
                }}
              >
                BLOCK
              </span>
            </div>

            {/* Bold Crimson X Slam right on "बिल्कुल नहीं" */}
            {showX && (
              <svg
                width="160"
                height="120"
                viewBox="0 0 160 120"
                style={{
                  position: "absolute",
                  transform: `scale(${xScale.toFixed(4)})`,
                  filter: "drop-shadow(0 6px 16px rgba(0, 0, 0, 0.9)) drop-shadow(0 0 22px rgba(255, 42, 42, 0.85))",
                }}
              >
                <line x1="22" y1="20" x2="138" y2="100" stroke="#FF2A2A" strokeOpacity="0.90" strokeWidth="13" strokeLinecap="round" />
                <line x1="138" y1="20" x2="22" y2="100" stroke="#FF2A2A" strokeOpacity="0.90" strokeWidth="13" strokeLinecap="round" />
              </svg>
            )}
          </div>
        </div>
      )}
    </SceneStage>
  );
};
