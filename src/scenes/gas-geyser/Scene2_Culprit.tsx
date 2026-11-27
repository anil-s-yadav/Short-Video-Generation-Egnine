import React from "react";
import { Img, interpolate, staticFile, useCurrentFrame } from "remotion";
import {
  ForegroundSlide,
  RubberStamp,
  SceneStage,
  SwingTag,
  TopTitle,
} from "../../engine";

/**
 * Scene 2 — THE HIDDEN CULPRIT (~12.7s..16.9s raw / 241 frames @ 60fps)
 */
export const Scene2_Culprit: React.FC = () => {
  const frame = useCurrentFrame();
  const pulse = 0.85 + 0.15 * Math.sin(frame * 0.14);
  const ringScale = interpolate(frame, [0, 35], [0.65, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const stampDelay = 138;

  return (
    <SceneStage
      mode="room"
      backdropSrc="gas-geyser/bg-bathroom-clear.png"
      lightingPreset="dramatic-dim"
      lightingIntensity={0.95}
      driftMode="push-in"
      driftScaleEnd={1.06}
      shakeAtFrame={stampDelay + 6}
      shakeMagnitude={3}
      transitionIn={{ type: "dissolve", frames: 8 }}
      transitionOut={{ type: "dissolve", frames: 8 }}
    >
      <TopTitle
        top="6.2%"
        setupFontSize={44}
        setupLine="THE SILENT"
        punchLine="CULPRIT"
        emotion="danger"
        delayFrames={4}
      />

      {/* Dramatic Crimson Spotlight Halo Behind Geyser */}
      <div
        style={{
          position: "absolute",
          top: 430,
          left: "50%",
          width: 820,
          height: 820,
          borderRadius: "50%",
          transform: `translateX(-50%) scale(${ringScale})`,
          background:
            "radial-gradient(circle, rgba(255,59,48,0.48) 0%, rgba(255,59,48,0.18) 46%, transparent 72%)",
          opacity: pulse,
          pointerEvents: "none",
          zIndex: 22,
        }}
      >
        <div
          style={{
            position: "absolute",
            inset: 75,
            borderRadius: "50%",
            border: "5px dashed rgba(255, 59, 48, 0.58)",
            transform: `rotate(${frame * 0.35}deg)`,
          }}
        />
      </div>

      {/* Hero Prop: Gas Geyser Larger Foreground */}
      <div
        style={{
          position: "absolute",
          top: 410,
          left: 0,
          right: 0,
          display: "flex",
          justifyContent: "center",
          zIndex: 30,
        }}
      >
        <ForegroundSlide from="bottom" delayFrames={8} distance={540} idleFloatPx={6}>
          <div style={{ position: "relative", display: "inline-block" }}>
            <Img
              src={staticFile("gas-geyser/prop-gas-geyser.png")}
              style={{
                width: 530,
                height: 940,
                objectFit: "contain",
              }}
            />

            <div
              style={{
                position: "absolute",
                top: 90,
                right: -135,
                zIndex: 35,
              }}
            >
              <SwingTag
                text="CLOSED ROOM"
                variant="hanging"
                tagColor="#F5E6C8"
                accentColor="#FF3B30"
                stemLength={70}
                delayFrames={36}
              />
            </div>
          </div>
        </ForegroundSlide>
      </div>

      {/* Bold Crimson Rubber Stamp Slam */}
      <div
        style={{
          position: "absolute",
          top: 1050,
          left: "50%",
          transform: "translateX(-50%)",
          zIndex: 48,
        }}
      >
        <RubberStamp
          text="THE CULPRIT"
          delayFrames={stampDelay}
          color="#FF3B30"
          rotate={-7}
          fontSize={76}
        />
      </div>
    </SceneStage>
  );
};
