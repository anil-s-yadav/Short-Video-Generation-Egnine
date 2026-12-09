import React from "react";
import {
  AbsoluteFill,
  OffthreadVideo,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { FocalSpotlight, ImpactFlash, PunchZoom, SceneStage } from "../../engine";
import { FraudSfx } from "./FraudSfx";
import { HINDI_CAPTION_FONT, HUD_UI_FONT } from "./fonts";
import { FRAUD_CALL_CUES, FRAUD_CALL_SCENES } from "./timeline";

const SCENE = FRAUD_CALL_SCENES[0];
const WARN_FRAME = FRAUD_CALL_CUES.scene1HelloWarnLocalFrame;

/**
 * Scene 01 — Frame-0 Trap Call Hook (01_frame0_trap_call.mp4)
 * - Instant Frame-0 live incoming-call pill (`● UNKNOWN CALL • 00:01 -> 00:03`, zero fade-in delay)
 * - Synced phone_vibrate.wav at Frame 0 (vol 0.24)
 * - On "भूलकर भी 'हेलो' मत बोलना!": 1.07 -> 1.13 camera punch-in + warning badge + sub_boom.wav
 */
export const Scene01_TrapCall: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Live timer ticking 00:01 -> 00:02 -> 00:03 synced to "तीन सेकंड"
  const secDisplay = frame < 42 ? "00:01" : frame < 85 ? "00:02" : "00:03";
  const dotOpacity = 0.55 + 0.45 * Math.sin(frame * 0.45);

  const showWarn = frame >= WARN_FRAME;
  const warnRel = Math.max(0, frame - WARN_FRAME);
  const warnPop = showWarn
    ? spring({
        frame: warnRel,
        fps,
        config: { damping: 12, stiffness: 280, mass: 0.65 },
      })
    : 0;
  const warnScale = interpolate(warnPop, [0, 1], [0.76, 1]);

  return (
    <SceneStage
      mode="room"
      driftMode="push-in"
      driftScaleEnd={1.0}
      shakeAtFrame={[
        { frame: 0, intensity: 2.5, durationFrames: 6 },
        { frame: WARN_FRAME, intensity: 4.5, durationFrames: 4 },
      ]}
      transitionIn={{ type: "none" }}
      transitionOut={{ type: "none" }}
    >
      <FraudSfx file="phone_vibrate.wav" from={0} durationInFrames={18} volume={0.24} />
      <FraudSfx file="sub_boom.wav" from={WARN_FRAME} durationInFrames={24} volume={0.22} />

      <ImpactFlash atFrame={WARN_FRAME} durationFrames={6} color="#FF3B30" peakOpacity={0.34} />

      <AbsoluteFill>
        <PunchZoom
          transformOrigin="center 35%"
          keyframes={[
            { frame: 0, scale: 1.05 },
            { frame: Math.max(1, WARN_FRAME - 2), scale: 1.055 },
            { frame: Math.min(SCENE.durationFrames - 1, WARN_FRAME + 6), scale: 1.09 },
            { frame: SCENE.durationFrames - 1, scale: 1.09 },
          ]}
        >
          <OffthreadVideo
            src={staticFile(SCENE.clip)}
            muted
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              objectPosition: "center 32%",
            }}
          />
        </PunchZoom>
        <FocalSpotlight innerRadiusPct={40} edgeOpacity={0.58} tintColor="18, 6, 8" />
      </AbsoluteFill>

      {/* Frame-0 Scroll-Stopper: zero fade-in delay, strictly inside 12%..26% Y and >=140px right clearance */}
      <div
        style={{
          position: "absolute",
          top: "12.8%",
          left: 140,
          right: 140,
          display: "flex",
          justifyContent: "center",
          zIndex: 62,
          pointerEvents: "none",
        }}
      >
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 14,
            backgroundColor: "rgba(10, 14, 22, 0.88)",
            border: "2.5px solid rgba(255, 59, 48, 0.9)",
            borderRadius: 999,
            padding: "11px 28px",
            boxShadow: "0 10px 28px rgba(0, 0, 0, 0.78), 0 0 22px rgba(255, 59, 48, 0.35)",
          }}
        >
          <span
            style={{
              width: 16,
              height: 16,
              borderRadius: "50%",
              backgroundColor: "#FF3B30",
              opacity: dotOpacity,
              boxShadow: "0 0 12px #FF3B30",
              flexShrink: 0,
            }}
          />
          <span
            style={{
              fontFamily: HUD_UI_FONT,
              fontWeight: 800,
              fontSize: 31,
              letterSpacing: "1.2px",
              color: "#FFFFFF",
              whiteSpace: "nowrap",
            }}
          >
            UNKNOWN CALL •{" "}
            <span style={{ color: "#FACC15", fontVariantNumeric: "tabular-nums" }}>
              {secDisplay}
            </span>
          </span>
        </div>
      </div>

      {/* Warning Badge on "भूलकर भी 'हेलो' मत बोलना!" */}
      {showWarn && (
        <div
          style={{
            position: "absolute",
            top: "21.5%",
            left: 140,
            right: 140,
            display: "flex",
            justifyContent: "center",
            zIndex: 65,
            pointerEvents: "none",
            transform: `scale(${warnScale.toFixed(4)})`,
            opacity: interpolate(warnRel, [0, 2], [0, 1], { extrapolateRight: "clamp" }),
          }}
        >
          <div
            style={{
              backgroundColor: "rgba(10, 14, 22, 0.90)",
              border: "3.5px solid #FF3B30",
              borderRadius: 18,
              padding: "12px 30px",
              boxShadow: "0 12px 32px rgba(0, 0, 0, 0.85), 0 0 28px rgba(255, 59, 48, 0.52)",
            }}
          >
            <span
              style={{
                display: "inline-block",
                fontFamily: HINDI_CAPTION_FONT,
                fontWeight: 900,
                fontSize: 48,
                lineHeight: 1.28,
                paddingTop: 2,
                paddingBottom: 2,
                color: "#FFFFFF",
                whiteSpace: "nowrap",
              }}
            >
              🚫 &apos;हेलो&apos; मत बोलना!
            </span>
          </div>
        </div>
      )}
    </SceneStage>
  );
};
