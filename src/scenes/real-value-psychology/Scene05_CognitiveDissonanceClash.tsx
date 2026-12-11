import React from "react";
import { AbsoluteFill, OffthreadVideo, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { GlitchSplit, SceneStage } from "../../engine";
import { RvSfx } from "./RvSfx";
import { HINDI_CAPTION_FONT } from "./fonts";
import { RV_CUES, RV_SCENES } from "./timeline";

const SCENE = RV_SCENES[4];
const CLASH_FRAME = RV_CUES.scene5ClashLocalFrame; // "'कॉग्निटिव डिसोनेंस'"
const PUNCH_FRAME = RV_CUES.scene5RightLabelLocalFrame; // "दो उल्टी बातें"

/**
 * Scene 05 — Cognitive Dissonance Brain Clash (05_cognitive_dissonance_clash.mp4, 1.15x)
 * - Exact BGM shift into Dark Control Beat on Scene 05 start ("पर ऐसा हुआ क्यों?")
 * - 2D Overlay #2: Flash two opposing minimalist labels above the left (Red) & right (Gold) brain
 *   ("नफरत ❌" vs. "मदद की ✅") + quick glitch/spark SFX (glitch_spark.wav) + 110% punch-in on "दो उल्टी बातें"
 */
export const Scene05_CognitiveDissonanceClash: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const showClash = frame >= CLASH_FRAME;
  const videoScale = frame >= PUNCH_FRAME ? 1.10 : 1.0;

  const relLeft = Math.max(0, frame - CLASH_FRAME);
  const popLeft = showClash ? spring({ frame: relLeft, fps, config: { damping: 12, stiffness: 320, mass: 0.5 } }) : 0;
  const leftScale = interpolate(popLeft, [0, 1], [0.76, 1.0]);

  const relRight = Math.max(0, frame - (CLASH_FRAME + 10));
  const showRight = frame >= CLASH_FRAME + 10;
  const popRight = showRight ? spring({ frame: relRight, fps, config: { damping: 12, stiffness: 320, mass: 0.5 } }) : 0;
  const rightScale = interpolate(popRight, [0, 1], [0.76, 1.0]);

  // Brief electric opposition flash accent when "दो उल्टी बातें" triggers
  const vsPulse = frame >= PUNCH_FRAME && frame < PUNCH_FRAME + 18 ? 1.08 : 1.0;

  return (
    <SceneStage mode="room" driftMode="push-in" driftScaleEnd={1.0} transitionIn={{ type: "none" }} transitionOut={{ type: "none" }}>
      <RvSfx file="whoosh.wav" from={0} durationInFrames={16} volume={0.16} />
      <RvSfx file="glitch_spark.wav" from={CLASH_FRAME} durationInFrames={26} volume={0.26} />
      <RvSfx file="glitch_spark.wav" from={PUNCH_FRAME} durationInFrames={24} volume={0.22} />

      <GlitchSplit atFrame={CLASH_FRAME} durationFrames={5} offsetPx={7}>
        <AbsoluteFill style={{ transform: `scale(${videoScale})`, transformOrigin: "center 42%" }}>
          <OffthreadVideo
            src={staticFile(SCENE.clip)}
            muted
            style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "center center" }}
          />
        </AbsoluteFill>
      </GlitchSplit>

      {/* Two opposing minimalist labels placed directly above Left (Red) & Right (Gold) brain hemispheres */}
      {showClash && (
        <div
          style={{
            position: "absolute",
            top: "18.2%",
            left: 140,
            right: 140,
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: 16,
            zIndex: 70,
            pointerEvents: "none",
            transform: `scale(${vsPulse})`,
          }}
        >
          {/* Left Brain Label: नफरत ❌ in Red */}
          <div
            style={{
              padding: "12px 24px",
              borderRadius: 16,
              backgroundColor: "rgba(14, 10, 14, 0.92)",
              border: "2.5px solid #FF2A2A",
              boxShadow: "0 10px 26px rgba(0, 0, 0, 0.85), 0 0 24px rgba(255, 42, 42, 0.45)",
              transform: `scale(${leftScale.toFixed(4)})`,
            }}
          >
            <span
              style={{
                fontFamily: HINDI_CAPTION_FONT,
                fontWeight: 900,
                fontSize: 38,
                color: "#FF2A2A",
                letterSpacing: "0.02em",
                whiteSpace: "nowrap",
              }}
            >
              नफरत ❌
            </span>
          </div>

          {/* Right Brain Label: मदद की ✅ in Gold */}
          {showRight && (
            <div
              style={{
                padding: "12px 24px",
                borderRadius: 16,
                backgroundColor: "rgba(14, 12, 10, 0.92)",
                border: "2.5px solid #FFD700",
                boxShadow: "0 10px 26px rgba(0, 0, 0, 0.85), 0 0 24px rgba(255, 215, 0, 0.45)",
                transform: `scale(${rightScale.toFixed(4)})`,
              }}
            >
              <span
                style={{
                  fontFamily: HINDI_CAPTION_FONT,
                  fontWeight: 900,
                  fontSize: 38,
                  color: "#FFD700",
                  letterSpacing: "0.02em",
                  whiteSpace: "nowrap",
                }}
              >
                मदद की ✅
              </span>
            </div>
          )}
        </div>
      )}
    </SceneStage>
  );
};
