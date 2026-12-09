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
import { HUD_UI_FONT } from "./fonts";
import { FRAUD_CALL_CUES, FRAUD_CALL_SCENES } from "./timeline";

const SCENE = FRAUD_CALL_SCENES[6];
const COUNT_START = FRAUD_CALL_CUES.scene7CountdownLocalFrame; // right on "तो तीन" (local 87)
const CALL_END = FRAUD_CALL_CUES.scene7CallEndLocalFrame; // right on "कॉल खुद कट जाएगी" (local 159)
const TICK_STEP = 19; // ~0.63s per step smoothly across "तीन सेकंड चुप रहिए"
const TICK_1 = COUNT_START;
const TICK_2 = COUNT_START + TICK_STEP;
const TICK_3 = COUNT_START + TICK_STEP * 2;

/**
 * Scene 07 — Calm Silence Solution ("इसलिए अगली बार अनजान कॉल पर सन्नाटा मिले, तो तीन सेकंड चुप रहिए—बॉट होगा तो कॉल खुद कट जाएगी।")
 * - Mood shift from red danger to calm emerald green (#22C55E)
 * - Clean top-center countdown pill (3 -> 2 -> 1 synced to 3x tick.wav @ 0.18)
 * - Morphs on "कॉल खुद कट जाएगी" into glowing green badge `CALL ENDED ✓` synced to call_end.wav @ 0.22
 */
export const Scene07_CalmSilence: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const greenMood = interpolate(frame, [0, 18], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const showPill = frame >= COUNT_START;
  const isEnded = frame >= CALL_END;

  let activeStep = 0;
  let stepRel = 0;
  let countDigit = "3";
  if (frame >= TICK_3) {
    activeStep = 3;
    stepRel = frame - TICK_3;
    countDigit = "1";
  } else if (frame >= TICK_2) {
    activeStep = 2;
    stepRel = frame - TICK_2;
    countDigit = "2";
  } else if (frame >= TICK_1) {
    activeStep = 1;
    stepRel = frame - TICK_1;
    countDigit = "3";
  }

  const endRel = Math.max(0, frame - CALL_END);
  const morphSpring = showPill
    ? spring({
        frame: isEnded ? endRel : stepRel,
        fps,
        config: { damping: 14, stiffness: 270, mass: 0.62 },
      })
    : 0;
  const pillScale = interpolate(morphSpring, [0, 1], [0.84, 1]);

  return (
    <SceneStage
      mode="room"
      driftMode="push-in"
      driftScaleEnd={1.0}
      transitionIn={{ type: "none" }}
      transitionOut={{ type: "none" }}
    >
      <FraudSfx file="whoosh.wav" from={0} durationInFrames={10} volume={0.15} />
      <FraudSfx file="tick.wav" from={TICK_1} durationInFrames={8} volume={0.18} />
      <FraudSfx file="tick.wav" from={TICK_2} durationInFrames={8} volume={0.18} />
      <FraudSfx file="tick.wav" from={TICK_3} durationInFrames={8} volume={0.18} />
      <FraudSfx file="call_end.wav" from={CALL_END} durationInFrames={18} volume={0.22} />

      <ImpactFlash atFrame={CALL_END} durationFrames={8} color="#22C55E" peakOpacity={0.24} />

      <AbsoluteFill>
        <PunchZoom
          transformOrigin="center 30%"
          keyframes={[
            { frame: 0, scale: 1.05 },
            { frame: SCENE.durationFrames - 1, scale: 1.05 },
          ]}
        >
          <OffthreadVideo
            src={staticFile(SCENE.clip)}
            playbackRate={0.85}
            muted
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              objectPosition: "center 28%",
            }}
          />
        </PunchZoom>

        {/* Subtle calm emerald atmosphere wash */}
        <AbsoluteFill
          style={{
            background: `radial-gradient(circle at 50% 48%, rgba(34, 197, 94, ${(
              0.08 * greenMood
            ).toFixed(3)}) 0%, rgba(6, 32, 18, ${(0.34 * greenMood).toFixed(3)}) 88%)`,
            pointerEvents: "none",
          }}
        />
        <FocalSpotlight innerRadiusPct={42} edgeOpacity={0.56} tintColor="6, 26, 14" />
      </AbsoluteFill>

      {/* Top-center Countdown (3 -> 2 -> 1) morphing cleanly into CALL ENDED ✓ */}
      {showPill && (
        <div
          style={{
            position: "absolute",
            top: "18%",
            left: 140,
            right: 140,
            display: "flex",
            justifyContent: "center",
            zIndex: 65,
            pointerEvents: "none",
            transform: `scale(${pillScale.toFixed(4)})`,
            opacity: interpolate(frame - COUNT_START, [0, 3], [0, 1], { extrapolateRight: "clamp" }),
          }}
        >
          {!isEnded ? (
            <div
              key={`count-${activeStep}`}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 16,
                backgroundColor: "rgba(10, 14, 22, 0.90)",
                border: "3px solid rgba(34, 197, 94, 0.9)",
                borderRadius: 999,
                padding: "12px 34px",
                boxShadow:
                  "0 12px 30px rgba(0, 0, 0, 0.82), 0 0 24px rgba(34, 197, 94, 0.38)",
              }}
            >
              <span
                style={{
                  width: 14,
                  height: 14,
                  borderRadius: "50%",
                  backgroundColor: "#22C55E",
                  boxShadow: "0 0 10px #22C55E",
                }}
              />
              <span
                style={{
                  fontFamily: HUD_UI_FONT,
                  fontWeight: 900,
                  fontSize: 44,
                  color: "#FFFFFF",
                  letterSpacing: "1px",
                  whiteSpace: "nowrap",
                }}
              >
                WAIT{" "}
                <span style={{ color: "#22C55E", fontSize: 52, fontVariantNumeric: "tabular-nums" }}>
                  {countDigit}...
                </span>
              </span>
            </div>
          ) : (
            <div
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 14,
                backgroundColor: "rgba(6, 28, 16, 0.92)",
                border: "3.5px solid #22C55E",
                borderRadius: 999,
                padding: "14px 36px",
                boxShadow:
                  "0 12px 34px rgba(0, 0, 0, 0.85), 0 0 32px rgba(34, 197, 94, 0.65)",
              }}
            >
              <span
                style={{
                  fontFamily: HUD_UI_FONT,
                  fontWeight: 900,
                  fontSize: 44,
                  letterSpacing: "1.4px",
                  color: "#FFFFFF",
                  whiteSpace: "nowrap",
                }}
              >
                CALL ENDED <span style={{ color: "#22C55E" }}>✓</span>
              </span>
            </div>
          )}
        </div>
      )}
    </SceneStage>
  );
};
