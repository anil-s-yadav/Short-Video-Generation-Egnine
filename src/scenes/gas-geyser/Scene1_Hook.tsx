import React from "react";
import { Ban, Flame, Lock, Wind, Zap } from "lucide-react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { montserratFont } from "../../components/paper/fonts";
import {
  SceneStage,
  SplitFlapCounter,
  TopTitle,
  WidgetSfx,
} from "../../engine";

const NO_SIGNS = [
  {
    text: "NO SHOCK",
    color: "#38BDF8",
    delay: 485, // "न कोई करंट लगा"
    Icon: Zap,
  },
  {
    text: "NO SMOKE",
    color: "#CBD5E1",
    delay: 569, // "न धुआं दिखा"
    Icon: Flame,
  },
  {
    text: "NO SMELL",
    color: "#FFAE00",
    delay: 645, // "न कोई बदबू आई"
    Icon: Wind,
  },
];

/**
 * Scene 1 — THE SILENT BATHROOM HOOK (0..12.10s sped / frames 0..725)
 * Feedback fixes applied:
 * - Zero thin small card clutter ("ZERO CURRENT", "ZERO SIGN" removed)
 * - Huge bold Montserrat 900 pills (NO SHOCK / NO SMOKE / NO SMELL) with crisp icons
 */
export const Scene1_Hook: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const floorDissolveStart = 362;
  const floorOpacity = interpolate(
    frame,
    [floorDissolveStart, floorDissolveStart + 8],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  // Door latch lock snaps shut on "दरवाज़ा बंद करते हैं" (~frame 198)
  const latchTrigger = 198;
  const latchSlide = spring({
    frame: Math.max(0, frame - latchTrigger),
    fps,
    config: { damping: 12, stiffness: 260, mass: 0.7 },
  });
  const latchVisible = frame >= 150 && frame < floorDissolveStart + 6;
  const latchEnter = spring({
    frame: Math.max(0, frame - 150),
    fps,
    config: { damping: 13, stiffness: 190, mass: 0.8 },
  });
  const isLocked = frame >= latchTrigger + 6;
  const latchCardOpacity =
    frame < floorDissolveStart
      ? interpolate(frame, [150, 158], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })
      : 1 - floorOpacity;

  const counterOpacity =
    frame >= 245 && frame < floorDissolveStart + 25
      ? interpolate(frame, [245, 255, floorDissolveStart + 8, floorDissolveStart + 24], [0, 1, 1, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : 0;

  return (
    <div style={{ position: "relative", width: 1080, height: 1920, overflow: "hidden" }}>
      <WidgetSfx sfx="doorLock" from={latchTrigger} durationInFrames={30} volume={0.22} />
      <WidgetSfx sfx="heartbeatLow" from={374} durationInFrames={45} volume={0.22} />
      <WidgetSfx sfx="heartbeatLow" from={430} durationInFrames={45} volume={0.18} />
      {NO_SIGNS.map((card, idx) => (
        <WidgetSfx key={idx} sfx="uiPop" from={card.delay} durationInFrames={16} volume={0.16} />
      ))}

      {/* Layer A: Clear Bathroom -> Locked Crossfade to Steamy Bathroom */}
      {frame <= floorDissolveStart + 10 && (
        <div style={{ position: "absolute", inset: 0 }}>
          <SceneStage
            mode="room"
            backdropSrc="gas-geyser/bg-bathroom-clear.png"
            endBackdropSrc="gas-geyser/bg-bathroom-steamy.png"
            crossfadeFrames={[255, 360]}
            lightingPreset={frame >= 260 ? "night" : "neutral"}
            lightingIntensity={frame >= 260 ? 0.52 : 0.3}
            driftMode="push-in"
            driftScaleEnd={1.06}
            shakeAtFrame={latchTrigger + 4}
            shakeMagnitude={3}
          />
        </div>
      )}

      {/* Layer B: Wet Floor Scene Dissolving Cleanly at Frame 362 */}
      {frame >= floorDissolveStart && (
        <div style={{ position: "absolute", inset: 0, opacity: floorOpacity }}>
          <SceneStage
            mode="room"
            backdropSrc="gas-geyser/bg-bathroom-floor.png"
            lightingPreset="alert-red"
            lightingIntensity={0.68}
            driftMode="push-in"
            driftScaleEnd={1.07}
            focusWindow={[472, 725]}
            blurMaxPx={8}
            shakeAtFrame={368}
            shakeMagnitude={2.5}
          />
        </div>
      )}

      {/* Locked Compact Top Title (Leaves top: 15% clean for Hinglish Captions) */}
      <TopTitle
        top="6.2%"
        setupFontSize={44}
        setupLine="10 MINUTES LATER..."
        punchLine="UNCONSCIOUS"
        emotion="danger"
        delayFrames={12}
      />

      {/* Part A: Big Clear Door Latch Snap */}
      {latchVisible && (
        <div
          style={{
            position: "absolute",
            top: 470,
            left: "50%",
            transform: `translate(-50%, 0) scale(${interpolate(latchEnter, [0, 1], [0.75, 1])})`,
            opacity: latchCardOpacity,
            zIndex: 35,
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 24,
              padding: "24px 44px",
              borderRadius: 26,
              backgroundColor: isLocked ? "rgba(127, 29, 29, 0.94)" : "rgba(15, 23, 42, 0.92)",
              border: `4px solid ${isLocked ? "#FF3B30" : "rgba(255,255,255,0.28)"}`,
              boxShadow: isLocked
                ? "0 22px 48px rgba(0,0,0,0.8), 0 0 36px rgba(255,59,48,0.5)"
                : "0 22px 48px rgba(0,0,0,0.7)",
            }}
          >
            <svg width="84" height="84" viewBox="0 0 86 86">
              <rect x="6" y="18" width="44" height="50" rx="8" fill="#1E293B" stroke="#94A3B8" strokeWidth="3" />
              <rect
                x={26 + (isLocked ? 34 : interpolate(latchSlide, [0, 1], [0, 34]))}
                y="34"
                width="34"
                height="18"
                rx="5"
                fill={isLocked ? "#FF3B30" : "#E2E8F0"}
                stroke="#0F172A"
                strokeWidth="2.5"
              />
              <rect x="58" y="14" width="22" height="58" rx="6" fill="#0F172A" stroke="#FF3B30" strokeWidth="3" />
            </svg>
            <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
              <Lock size={40} color="#FFFFFF" strokeWidth={2.8} />
              <span
                style={{
                  fontFamily: montserratFont,
                  fontWeight: 900,
                  fontSize: 48,
                  letterSpacing: "0.5px",
                  color: "#FFFFFF",
                }}
              >
                {isLocked ? "DOOR LOCKED" : "CLOSING..."}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* 00 MIN -> 10 MIN Roll Counter */}
      {counterOpacity > 0.01 && (
        <div
          style={{
            position: "absolute",
            top: 680,
            left: 0,
            right: 0,
            display: "flex",
            justifyContent: "center",
            transform: "scale(1.12)",
            opacity: counterOpacity,
            zIndex: 38,
          }}
        >
          <SplitFlapCounter
            fromValue={0}
            toValue={10}
            padDigits={2}
            suffix=" MIN"
            startFrame={258}
            durationFrames={85}
            accentColor="#FF3B30"
            size="lg"
          />
        </div>
      )}

      {/* Part C: 3 Massive, Ultra-Clean Minimalist Pills (Zero small/congested text!) */}
      <div
        style={{
          position: "absolute",
          top: 470,
          left: 84,
          right: 84,
          display: "flex",
          flexDirection: "column",
          gap: 38,
          zIndex: 45,
        }}
      >
        {NO_SIGNS.map((item, idx) => {
          const rel = frame - item.delay;
          if (rel < 0) return null;
          const pop = spring({
            frame: rel,
            fps,
            config: { damping: 12, stiffness: 220, mass: 0.78 },
          });
          const IconComp = item.Icon;

          return (
            <div
              key={idx}
              style={{
                height: 196,
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                padding: "0 42px",
                borderRadius: 30,
                backgroundColor: "rgba(10, 15, 28, 0.9)",
                border: `4px solid ${item.color}`,
                boxShadow: `0 26px 56px rgba(0, 0, 0, 0.78), 0 0 32px ${item.color}33`,
                transform: `translateY(${interpolate(pop, [0, 1], [60, 0])}px) scale(${interpolate(
                  pop,
                  [0, 1],
                  [0.82, 1]
                )})`,
                opacity: interpolate(rel, [0, 5], [0, 1], { extrapolateRight: "clamp" }),
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 30 }}>
                <div
                  style={{
                    width: 110,
                    height: 110,
                    borderRadius: 24,
                    backgroundColor: `${item.color}1F`,
                    border: `3px solid ${item.color}`,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flexShrink: 0,
                  }}
                >
                  <IconComp size={56} color={item.color} strokeWidth={2.8} />
                </div>
                <span
                  style={{
                    fontFamily: montserratFont,
                    fontWeight: 900,
                    fontSize: 66,
                    lineHeight: 1.0,
                    letterSpacing: "0.5px",
                    color: "#FFFFFF",
                  }}
                >
                  {item.text}
                </span>
              </div>

              {/* Bold Red Prohibition Circle */}
              <div
                style={{
                  width: 84,
                  height: 84,
                  borderRadius: "50%",
                  backgroundColor: "rgba(255, 59, 48, 0.18)",
                  border: "4px solid #FF3B30",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  flexShrink: 0,
                }}
              >
                <Ban size={48} color="#FF3B30" strokeWidth={3} />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
