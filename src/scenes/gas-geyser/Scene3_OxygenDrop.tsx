import React from "react";
import { DoorClosed, Flame, Lock } from "lucide-react";
import { Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { montserratFont } from "../../components/paper/fonts";
import {
  ForegroundSlide,
  RubberStamp,
  SceneStage,
  TopTitle,
  WidgetSfx,
} from "../../engine";

const mixAmberToCrimson = (t: number): string => {
  const clamped = Math.max(0, Math.min(1, t));
  const r = 255;
  const g = Math.round(174 + (59 - 174) * clamped);
  const b = Math.round(0 + (48 - 0) * clamped);
  return `rgb(${r}, ${g}, ${b})`;
};

/**
 * Scene 3 — OXYGEN DEPLETION & INCOMPLETE COMBUSTION (~16.9s..35.5s raw / 1064 frames @ 60fps)
 * Upgraded with bold chunky Montserrat 900 labels and zero thin congested subtext.
 */
export const Scene3_OxygenDrop: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const o2Percent = Math.round(
    interpolate(frame, [0, 320, 500, 620, 740, 1064], [21, 21, 18, 14, 6, 5], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    })
  );

  const burnShift = interpolate(frame, [620, 810], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const titleColor = mixAmberToCrimson(burnShift);
  const windowLocked = frame >= 340;
  const doorLocked = frame >= 425;

  const coRevealStart = 964;
  const coStampStart = 982;
  const coPop = spring({
    frame: Math.max(0, frame - coRevealStart),
    fps,
    config: { damping: 12, stiffness: 210, mass: 0.78 },
  });
  const inClimax = frame >= coRevealStart;
  const stageDimOnCo = inClimax
    ? interpolate(frame, [coRevealStart, coRevealStart + 14], [1, 0.25], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })
    : 1;

  const gaugeColor =
    o2Percent >= 18 ? "#22D3EE" : o2Percent >= 13 ? "#FFAE00" : "#FF3B30";

  const flicker = 1 + 0.1 * Math.sin(frame * 0.45) + 0.05 * Math.cos(frame * 0.85);

  return (
    <SceneStage
      mode="macro"
      macroGradient={
        burnShift > 0.45
          ? "radial-gradient(circle at 50% 42%, #2B131C 0%, #120B16 58%, #05070D 100%)"
          : "radial-gradient(circle at 50% 42%, #132238 0%, #09111F 58%, #04070D 100%)"
      }
      macroGridColor={burnShift > 0.5 ? "rgba(255, 59, 48, 0.09)" : "rgba(56, 189, 248, 0.08)"}
      lightingPreset={burnShift > 0.5 ? "alert-red" : "neutral"}
      lightingIntensity={burnShift > 0.5 ? 0.52 : 0.2}
      driftMode="float"
      driftScaleEnd={1.05}
      shakeAtFrame={[346, 431, coStampStart + 6]}
      shakeMagnitude={3}
      transitionIn={{ type: "dissolve", frames: 8 }}
      transitionOut={{ type: "dissolve", frames: 8 }}
    >
      <WidgetSfx sfx="doorLock" from={340} durationInFrames={28} volume={0.18} />
      <WidgetSfx sfx="doorLock" from={425} durationInFrames={28} volume={0.18} />
      <WidgetSfx sfx="heartbeatLow" from={coRevealStart} durationInFrames={45} volume={0.23} />

      <TopTitle
        top="6.2%"
        setupFontSize={42}
        setupLine="OXYGEN DROPS ➔"
        punchLine="CARBON MONOXIDE"
        punchColorOverride={titleColor}
        delayFrames={4}
      />

      {/* Split Diagnostic Stage Filling Vertical Safe Space (top: 405..1420) */}
      <div
        style={{
          position: "absolute",
          top: 405,
          left: 44,
          right: 44,
          height: 1010,
          opacity: stageDimOnCo,
          zIndex: 28,
        }}
      >
        {/* LEFT COLUMN */}
        <div style={{ position: "absolute", left: 0, top: 0, width: 585, height: 1010 }}>
          <ForegroundSlide from="left" delayFrames={8} distance={420} idleFloatPx={4}>
            <div style={{ position: "relative", width: 560, height: 640 }}>
              <Img
                src={staticFile("gas-geyser/prop-gas-geyser.png")}
                style={{
                  position: "absolute",
                  left: 16,
                  top: 0,
                  width: 410,
                  height: 640,
                  objectFit: "contain",
                }}
              />

              <svg
                width="260"
                height="260"
                viewBox="0 0 260 260"
                style={{ position: "absolute", left: 205, top: 555, zIndex: 15 }}
              >
                <path
                  d="M 10 0 L 10 100 Q 10 135 50 135 L 180 135 L 180 220"
                  fill="none"
                  stroke="#F59E0B"
                  strokeWidth="10"
                  strokeLinecap="round"
                />
                <path
                  d="M 10 0 L 10 100 Q 10 135 50 135 L 180 135 L 180 220"
                  fill="none"
                  stroke="#FEF08A"
                  strokeWidth="4"
                  strokeDasharray="14 18"
                  strokeDashoffset={frame * 2.4}
                />
              </svg>

              <Img
                src={staticFile("gas-geyser/prop-lpg-cylinder.png")}
                style={{
                  position: "absolute",
                  left: 335,
                  top: 680,
                  width: 195,
                  height: 325,
                  objectFit: "contain",
                  filter: "drop-shadow(0 18px 28px rgba(0,0,0,0.8))",
                }}
              />

              {/* Animated Cutaway Burner Chamber */}
              <div
                style={{
                  position: "absolute",
                  left: 16,
                  top: 235,
                  width: 530,
                  height: 375,
                  borderRadius: 28,
                  backgroundColor: "rgba(9, 14, 26, 0.95)",
                  border: `3.5px solid ${burnShift > 0.5 ? "#FF3B30" : "#38BDF8"}`,
                  boxShadow:
                    burnShift > 0.5
                      ? "0 20px 44px rgba(0,0,0,0.85), 0 0 36px rgba(255,59,48,0.45)"
                      : "0 20px 44px rgba(0,0,0,0.85), 0 0 28px rgba(56,189,248,0.3)",
                  overflow: "hidden",
                  zIndex: 25,
                }}
              >
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    padding: "14px 20px",
                    backgroundColor: "rgba(255,255,255,0.08)",
                    borderBottom: "1px solid rgba(255,255,255,0.14)",
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <Flame
                      size={28}
                      color={burnShift > 0.5 ? "#FF3B30" : "#38BDF8"}
                      fill={burnShift > 0.5 ? "#FFAE00" : "#38BDF8"}
                    />
                    <span
                      style={{
                        fontFamily: montserratFont,
                        fontWeight: 900,
                        fontSize: 25,
                        color: "#FFFFFF",
                      }}
                    >
                      {burnShift > 0.5 ? "INCOMPLETE BURN" : "LPG + O₂ BURN"}
                    </span>
                  </div>
                  <span
                    style={{
                      padding: "4px 14px",
                      borderRadius: 999,
                      backgroundColor: burnShift > 0.5 ? "#FF3B30" : "#22D3EE",
                      fontFamily: montserratFont,
                      fontWeight: 900,
                      fontSize: 18,
                      color: "#05070D",
                    }}
                  >
                    {burnShift > 0.5 ? "CO" : "OK"}
                  </span>
                </div>

                <svg width="530" height="310" viewBox="0 0 530 310">
                  <rect x="75" y="250" width="380" height="24" rx="6" fill="#334155" stroke="#64748B" strokeWidth="2" />
                  {[130, 198, 265, 332, 400].map((bx, i) => {
                    const fHeight = (82 + burnShift * 36) * flicker;
                    const blueOpacity = 1 - burnShift * 0.85;
                    const orangeOpacity = burnShift;
                    const sway = Math.sin(frame * 0.25 + i * 1.3) * (3 + burnShift * 12);
                    return (
                      <g key={i}>
                        {blueOpacity > 0.05 && (
                          <path
                            d={`M ${bx - 18} 250 Q ${bx - 13} ${250 - fHeight * 0.55} ${bx} ${
                              250 - fHeight
                            } Q ${bx + 13} ${250 - fHeight * 0.55} ${bx + 18} 250 Z`}
                            fill="#38BDF8"
                            opacity={blueOpacity * 0.92}
                          />
                        )}
                        {orangeOpacity > 0.05 && (
                          <path
                            d={`M ${bx - 24} 250 Q ${bx + sway - 15} ${250 - fHeight * 0.6} ${
                              bx + sway
                            } ${250 - fHeight * 1.15} Q ${bx + sway + 15} ${250 - fHeight * 0.6} ${
                              bx + 24
                            } 250 Z`}
                            fill={i % 2 === 0 ? "#FF8A00" : "#FF3B30"}
                            opacity={orangeOpacity * 0.92}
                          />
                        )}
                      </g>
                    );
                  })}

                  {Array.from({ length: 6 }, (_, i) => {
                    const p = (frame * 0.018 + i * 0.16) % 1;
                    const startX = i % 2 === 0 ? 35 : 495;
                    const x = interpolate(p, [0, 1], [startX, 265]);
                    const y = interpolate(p, [0, 1], [65 + i * 24, 220]);
                    const alpha = (1 - burnShift * 0.88) * Math.sin(p * Math.PI);
                    return (
                      <g key={`o2-${i}`} opacity={alpha}>
                        <circle cx={x} cy={y} r="18" fill="rgba(34, 211, 238, 0.3)" stroke="#22D3EE" strokeWidth="3" />
                        <text
                          x={x}
                          y={y + 6}
                          textAnchor="middle"
                          fill="#FFFFFF"
                          fontSize="17"
                          fontWeight="900"
                          fontFamily={montserratFont}
                        >
                          O₂
                        </text>
                      </g>
                    );
                  })}

                  {burnShift > 0.2 &&
                    Array.from({ length: 8 }, (_, i) => {
                      const p = (frame * 0.014 + i * 0.125) % 1;
                      const cx = 105 + ((i * 54) % 320) + Math.sin(frame * 0.08 + i) * 18;
                      const cy = interpolate(p, [0, 1], [200, 20]);
                      const alpha = burnShift * Math.sin(p * Math.PI);
                      return (
                        <g key={`co-${i}`} opacity={alpha}>
                          <circle cx={cx} cy={cy} r="22" fill="#450A0A" stroke="#FF3B30" strokeWidth="3" />
                          <text
                            x={cx}
                            y={cy + 7}
                            textAnchor="middle"
                            fill="#FFFFFF"
                            fontSize="19"
                            fontWeight="900"
                            fontFamily={montserratFont}
                          >
                            CO
                          </text>
                        </g>
                      );
                    })}
                </svg>
              </div>
            </div>
          </ForegroundSlide>
        </div>

        {/* RIGHT COLUMN: SEALED LOCKS + OXYGEN GAUGE */}
        <div
          style={{
            position: "absolute",
            right: 0,
            top: 0,
            width: 375,
            height: 980,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 22,
          }}
        >
          <div style={{ display: "flex", gap: 14, width: "100%" }}>
            {[
              { label: "WINDOW", locked: windowLocked },
              { label: "DOOR", locked: doorLocked },
            ].map((item, idx) => (
              <div
                key={idx}
                style={{
                  flex: 1,
                  padding: "16px 10px",
                  borderRadius: 20,
                  backgroundColor: item.locked ? "rgba(127, 29, 29, 0.92)" : "rgba(15, 23, 42, 0.9)",
                  border: `3px solid ${item.locked ? "#FF3B30" : "rgba(255,255,255,0.2)"}`,
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: 8,
                }}
              >
                <div style={{ position: "relative" }}>
                  {idx === 0 ? (
                    <svg width="44" height="44" viewBox="0 0 40 40">
                      <rect x="4" y="4" width="32" height="32" rx="4" fill="#1E293B" stroke="#CBD5E1" strokeWidth="2.5" />
                      <line x1="20" y1="4" x2="20" y2="36" stroke="#CBD5E1" strokeWidth="2" />
                      <line x1="4" y1="20" x2="36" y2="20" stroke="#CBD5E1" strokeWidth="2" />
                    </svg>
                  ) : (
                    <DoorClosed size={44} color="#CBD5E1" />
                  )}
                  {item.locked && (
                    <div
                      style={{
                        position: "absolute",
                        inset: -6,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        backgroundColor: "rgba(255,59,48,0.92)",
                        borderRadius: "50%",
                      }}
                    >
                      <Lock size={24} color="#FFFFFF" strokeWidth={3} />
                    </div>
                  )}
                </div>
                <span
                  style={{
                    fontFamily: montserratFont,
                    fontWeight: 900,
                    fontSize: 22,
                    color: item.locked ? "#FFFFFF" : "#CBD5E1",
                  }}
                >
                  {item.locked ? "SEALED" : item.label}
                </span>
              </div>
            ))}
          </div>

          {/* Vertical Glass Oxygen Gauge */}
          <div
            style={{
              width: "100%",
              flex: 1,
              padding: "24px 20px",
              borderRadius: 28,
              backgroundColor: "rgba(15, 23, 42, 0.92)",
              border: `3.5px solid ${o2Percent <= 11 ? "#FF3B30" : "rgba(255,255,255,0.2)"}`,
              boxShadow: "0 24px 50px rgba(0,0,0,0.75)",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <div style={{ textAlign: "center" }}>
              <div
                style={{
                  fontFamily: montserratFont,
                  fontWeight: 900,
                  fontSize: 28,
                  color: "#E2E8F0",
                }}
              >
                O₂ LEVEL
              </div>
              <div
                style={{
                  marginTop: 4,
                  fontFamily: montserratFont,
                  fontWeight: 900,
                  fontSize: o2Percent <= 9 ? 54 : 78,
                  lineHeight: 1.0,
                  color: gaugeColor,
                  textShadow: `0 0 24px ${gaugeColor}55`,
                }}
              >
                {o2Percent <= 9 ? "CRITICAL" : `${o2Percent}%`}
              </div>
            </div>

            <div
              style={{
                position: "relative",
                width: 128,
                height: 480,
                borderRadius: 64,
                backgroundColor: "#060B14",
                border: "4px solid rgba(255,255,255,0.24)",
                overflow: "hidden",
              }}
            >
              {[25, 50, 75].map((pct) => (
                <div
                  key={pct}
                  style={{
                    position: "absolute",
                    bottom: `${pct}%`,
                    left: 14,
                    right: 14,
                    height: 3,
                    backgroundColor: "rgba(255,255,255,0.18)",
                    zIndex: 5,
                  }}
                />
              ))}
              <div
                style={{
                  position: "absolute",
                  bottom: 0,
                  left: 0,
                  right: 0,
                  height: `${interpolate(o2Percent, [5, 21], [14, 92])}%`,
                  background: `linear-gradient(180deg, ${gaugeColor} 0%, ${gaugeColor}AA 100%)`,
                  boxShadow: `0 0 32px ${gaugeColor}`,
                }}
              />
            </div>

            <div
              style={{
                padding: "8px 22px",
                borderRadius: 999,
                backgroundColor: `${gaugeColor}28`,
                border: `2.5px solid ${gaugeColor}`,
              }}
            >
              <span
                style={{
                  fontFamily: montserratFont,
                  fontWeight: 900,
                  fontSize: 24,
                  color: "#FFFFFF",
                }}
              >
                {o2Percent >= 18 ? "SAFE" : o2Percent >= 12 ? "LOW O₂" : "HYPOXIA"}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Giant Climax CO Badge + DEADLY GAS */}
      {inClimax && (
        <div
          style={{
            position: "absolute",
            top: 470,
            left: 0,
            right: 0,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 36,
            zIndex: 55,
          }}
        >
          <div
            style={{
              width: 440,
              height: 440,
              borderRadius: "50%",
              background: "radial-gradient(circle, #7F1D1D 0%, #450A0A 68%, #1F0709 100%)",
              border: "12px solid #FF3B30",
              boxShadow: "0 0 85px rgba(255, 59, 48, 0.78), 0 30px 65px rgba(0, 0, 0, 0.9)",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              transform: `scale(${interpolate(coPop, [0, 1], [0.45, 1])})`,
              opacity: interpolate(frame - coRevealStart, [0, 6], [0, 1], { extrapolateRight: "clamp" }),
            }}
          >
            <span
              style={{
                fontFamily: montserratFont,
                fontWeight: 900,
                fontSize: 185,
                lineHeight: 0.95,
                color: "#FFFFFF",
                textShadow: "0 0 30px rgba(255,59,48,0.85)",
              }}
            >
              CO
            </span>
            <span
              style={{
                marginTop: 6,
                fontFamily: montserratFont,
                fontWeight: 900,
                fontSize: 30,
                color: "#FFAE00",
              }}
            >
              CARBON MONOXIDE
            </span>
          </div>

          <RubberStamp
            text="DEADLY GAS"
            delayFrames={coStampStart}
            color="#FF3B30"
            rotate={-6}
            fontSize={82}
          />
        </div>
      )}
    </SceneStage>
  );
};
