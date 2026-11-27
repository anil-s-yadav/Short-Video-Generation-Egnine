import React from "react";
import { Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { montserratFont } from "../../components/paper/fonts";
import {
  ForegroundSlide,
  PinnedCard,
  RubberStamp,
  SceneStage,
  SplitFlapCounter,
  TopTitle,
  WidgetSfx,
} from "../../engine";

const RECEPTORS = [
  { x: 205, y: 185, start: 118, angle: -25 },
  { x: 385, y: 195, start: 136, angle: 20 },
  { x: 185, y: 350, start: 154, angle: -40 },
  { x: 375, y: 355, start: 172, angle: 35 },
];

/**
 * Scene 5 — 200x HEMOGLOBIN HIJACK & GAS GEYSER SYNDROME (~48.5s..68.2s raw / 1127 frames @ 60fps)
 * Feedback fixes applied:
 * - Bigger Hemoglobin, Brain, AND MUCH LARGER Dizzy Human (840x1140) & Doctor (670x1040) cutouts filling canvas!
 * - Wide chunky Montserrat 900 typography across all cards, bars, and symptoms
 */
export const Scene5_BloodHijack: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const partAVisible = frame < 340;
  const partAOpacity =
    frame < 320
      ? 1
      : interpolate(frame, [320, 338], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const partBVisible = frame >= 324 && frame < 958;
  const partBOpacity = interpolate(frame, [324, 338, 940, 956], [0, 1, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const partCVisible = frame >= 942;

  const brainO2 = Math.round(
    interpolate(frame, [340, 505], [100, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })
  );

  const symptomFade =
    frame < 690
      ? 1
      : interpolate(frame, [690, 720], [1, 0.25], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const dizzyPhase = frame >= 690;
  const medicalStampStart = 1006;

  return (
    <SceneStage
      mode="macro"
      macroGradient="radial-gradient(circle at 50% 42%, #2B0F18 0%, #130812 58%, #060409 100%)"
      macroGridColor="rgba(255, 59, 48, 0.08)"
      lightingPreset="alert-red"
      lightingIntensity={0.44}
      driftMode="float"
      driftScaleEnd={1.05}
      shakeAtFrame={[138, 174, medicalStampStart + 6]}
      shakeMagnitude={3}
      transitionIn={{ type: "dissolve", frames: 8 }}
      transitionOut={{ type: "dissolve", frames: 8 }}
    >
      <WidgetSfx sfx="uiPop" from={120} durationInFrames={14} volume={0.14} />
      <WidgetSfx sfx="uiPop" from={156} durationInFrames={14} volume={0.14} />
      <WidgetSfx sfx="heartbeatLow" from={485} durationInFrames={48} volume={0.22} />
      <WidgetSfx sfx="uiPop" from={544} durationInFrames={14} volume={0.14} />
      <WidgetSfx sfx="uiPop" from={636} durationInFrames={14} volume={0.14} />

      <TopTitle
        top="6.2%"
        setupFontSize={40}
        setupLine="200x BLOOD HIJACK"
        punchLine="GAS GEYSER SYNDROME"
        emotion="danger"
        delayFrames={4}
      />

      {/* PART A: HEMOGLOBIN HIJACK */}
      {partAVisible && (
        <div
          style={{
            position: "absolute",
            top: 405,
            left: 0,
            right: 0,
            height: 1000,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "space-between",
            paddingBottom: 30,
            opacity: partAOpacity,
            zIndex: 35,
          }}
        >
          <div style={{ position: "relative", width: 580, height: 550 }}>
            <Img
              src={staticFile("gas-geyser/prop-blood-cell.png")}
              style={{
                width: "100%",
                height: "100%",
                objectFit: "contain",
                transform: `scale(${1 + Math.sin(frame * 0.08) * 0.025}) rotate(${
                  Math.sin(frame * 0.04) * 2.5
                }deg)`,
                filter: "drop-shadow(0 24px 48px rgba(0,0,0,0.82))",
              }}
            />

            <svg width="580" height="550" viewBox="0 0 580 550" style={{ position: "absolute", inset: 0 }}>
              {RECEPTORS.map((rec, i) => {
                const coSnap = spring({
                  frame: Math.max(0, frame - rec.start),
                  fps,
                  config: { damping: 12, stiffness: 250, mass: 0.7 },
                });
                const isLocked = frame >= rec.start + 6;
                const o2Dist = isLocked
                  ? interpolate(frame, [rec.start, rec.start + 35], [24, 175], {
                      extrapolateLeft: "clamp",
                      extrapolateRight: "clamp",
                    })
                  : interpolate(frame, [20 + i * 10, rec.start - 5], [140, 36], {
                      extrapolateLeft: "clamp",
                      extrapolateRight: "clamp",
                    });
                const rad = ((rec.angle - 90) * Math.PI) / 180;
                const o2X = rec.x + Math.cos(rad) * o2Dist;
                const o2Y = rec.y + Math.sin(rad) * o2Dist;
                const o2Alpha = isLocked
                  ? interpolate(frame, [rec.start, rec.start + 35], [0.9, 0.15], {
                      extrapolateLeft: "clamp",
                      extrapolateRight: "clamp",
                    })
                  : interpolate(frame, [20 + i * 10, 40 + i * 10], [0, 0.95], {
                      extrapolateLeft: "clamp",
                      extrapolateRight: "clamp",
                    });

                const coOffset = interpolate(coSnap, [0, 1], [155, 0]);
                const coX = rec.x - Math.cos(rad) * coOffset;
                const coY = rec.y + Math.sin(rad) * coOffset * 0.4;

                return (
                  <g key={i}>
                    <circle
                      cx={rec.x}
                      cy={rec.y}
                      r="36"
                      fill="rgba(15, 23, 42, 0.8)"
                      stroke={isLocked ? "#FF3B30" : "#38BDF8"}
                      strokeWidth="4.5"
                    />
                    <g opacity={o2Alpha}>
                      <circle cx={o2X} cy={o2Y} r="23" fill="#0E7490" stroke="#22D3EE" strokeWidth="3.5" />
                      <text
                        x={o2X}
                        y={o2Y + 7}
                        textAnchor="middle"
                        fill="#ECFEFF"
                        fontSize="18"
                        fontWeight="900"
                        fontFamily={montserratFont}
                      >
                        O₂
                      </text>
                    </g>
                    {frame >= rec.start && (
                      <g>
                        <circle cx={coX} cy={coY} r="30" fill="#991B1B" stroke="#FFAE00" strokeWidth="4.5" />
                        <text
                          x={coX}
                          y={coY + 8}
                          textAnchor="middle"
                          fill="#FFFFFF"
                          fontSize="22"
                          fontWeight="900"
                          fontFamily={montserratFont}
                        >
                          CO
                        </text>
                      </g>
                    )}
                  </g>
                );
              })}
            </svg>

            <div
              style={{
                position: "absolute",
                bottom: 4,
                left: "50%",
                transform: "translateX(-50%)",
                padding: "8px 30px",
                borderRadius: 999,
                backgroundColor: "rgba(15,23,42,0.94)",
                border: "3px solid #FF3B30",
              }}
            >
              <span
                style={{
                  fontFamily: montserratFont,
                  fontWeight: 900,
                  fontSize: 30,
                  color: "#FFFFFF",
                }}
              >
                HEMOGLOBIN
              </span>
            </div>
          </div>

          <SplitFlapCounter
            fromValue={1}
            toValue={200}
            padDigits={3}
            suffix="x FASTER"
            startFrame={165}
            durationFrames={60}
            accentColor="#FF3B30"
            size="lg"
          />
        </div>
      )}

      {/* PART B: BRAIN O2 CUTOFF + BIGGER DIZZY PERSON */}
      {partBVisible && (
        <div
          style={{
            position: "absolute",
            top: 390,
            left: 36,
            right: 36,
            height: 1120,
            opacity: partBOpacity,
            zIndex: 35,
          }}
        >
          {!dizzyPhase && (
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 30 }}>
              <div style={{ position: "relative", width: 650, height: 500 }}>
                <Img
                  src={staticFile("gas-geyser/prop-brain-3d.png")}
                  style={{
                    width: "100%",
                    height: "100%",
                    objectFit: "contain",
                    filter: `brightness(${interpolate(brainO2, [0, 100], [0.42, 1.0])}) saturate(${interpolate(
                      brainO2,
                      [0, 100],
                      [0.2, 1.0]
                    )}) drop-shadow(0 24px 46px rgba(0,0,0,0.85))`,
                  }}
                />

                <svg width="650" height="500" viewBox="0 0 650 500" style={{ position: "absolute", inset: 0 }}>
                  {[
                    "M 185 225 Q 275 140 375 175 T 480 235",
                    "M 210 280 Q 310 230 435 280",
                    "M 255 150 Q 315 220 295 330",
                    "M 365 155 Q 385 230 355 320",
                  ].map((d, idx) => (
                    <path
                      key={idx}
                      d={d}
                      fill="none"
                      stroke={brainO2 > 20 ? "#38BDF8" : "#FF3B30"}
                      strokeWidth="6"
                      strokeLinecap="round"
                      strokeDasharray="14 12"
                      strokeDashoffset={-frame * 1.5}
                      opacity={interpolate(brainO2, [0, 100], [0.14, 0.94])}
                    />
                  ))}
                </svg>
              </div>

              <div
                style={{
                  width: 840,
                  padding: "22px 32px",
                  borderRadius: 24,
                  backgroundColor: "rgba(15, 23, 42, 0.94)",
                  border: `4px solid ${brainO2 <= 15 ? "#FF3B30" : "#38BDF8"}`,
                  boxShadow: "0 20px 44px rgba(0,0,0,0.75)",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    marginBottom: 14,
                  }}
                >
                  <span
                    style={{
                      fontFamily: montserratFont,
                      fontWeight: 900,
                      fontSize: 34,
                      color: "#FFFFFF",
                    }}
                  >
                    BRAIN O₂ SUPPLY
                  </span>
                  <span
                    style={{
                      fontFamily: montserratFont,
                      fontWeight: 900,
                      fontSize: 52,
                      color: brainO2 <= 15 ? "#FF3B30" : "#38BDF8",
                    }}
                  >
                    {brainO2}%
                  </span>
                </div>
                <div
                  style={{
                    width: "100%",
                    height: 28,
                    borderRadius: 999,
                    backgroundColor: "#050810",
                    overflow: "hidden",
                    border: "2px solid rgba(255,255,255,0.18)",
                  }}
                >
                  <div
                    style={{
                      width: `${brainO2}%`,
                      height: "100%",
                      background:
                        brainO2 <= 15
                          ? "#FF3B30"
                          : "linear-gradient(90deg, #FFAE00 0%, #38BDF8 100%)",
                    }}
                  />
                </div>
              </div>

              <div style={{ display: "flex", gap: 26, marginTop: 8, opacity: symptomFade }}>
                {[
                  { label: "NO COUGH", delay: 544 },
                  { label: "NO PANIC", delay: 636 },
                ].map((b, i) => {
                  if (frame < b.delay) return null;
                  const sp = spring({
                    frame: frame - b.delay,
                    fps,
                    config: { damping: 12, stiffness: 220 },
                  });
                  return (
                    <div
                      key={i}
                      style={{
                        padding: "18px 40px",
                        borderRadius: 20,
                        backgroundColor: "rgba(255, 255, 255, 0.96)",
                        border: "4px solid #FF3B30",
                        transform: `scale(${interpolate(sp, [0, 1], [0.7, 1])})`,
                        boxShadow: "0 16px 34px rgba(0,0,0,0.7)",
                      }}
                    >
                      <span
                        style={{
                          fontFamily: montserratFont,
                          fontWeight: 900,
                          fontSize: 44,
                          color: "#0F172A",
                        }}
                      >
                        ✕ {b.label}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Phase 2 (690..956): HUGE DIZZY HUMAN FILLING VERTICAL FRAME */}
          {dizzyPhase && (
            <div
              style={{
                position: "relative",
                width: "100%",
                height: "100%",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "flex-end",
              }}
            >
              {[0, 1, 2].map((ring) => {
                const cycle = ((frame - 690 + ring * 26) % 78) / 78;
                return (
                  <div
                    key={ring}
                    style={{
                      position: "absolute",
                      top: 90,
                      width: interpolate(cycle, [0, 1], [240, 940]),
                      height: interpolate(cycle, [0, 1], [240, 940]),
                      borderRadius: "50%",
                      border: "5px solid rgba(255, 174, 0, 0.72)",
                      opacity: (1 - cycle) * 0.78,
                      pointerEvents: "none",
                    }}
                  />
                );
              })}

              <ForegroundSlide from="bottom" delayFrames={692} distance={380} idleFloatPx={6}>
                <Img
                  src={staticFile("gas-geyser/prop-person-dizzy.png")}
                  style={{
                    width: 840,
                    height: 1120,
                    objectFit: "contain",
                    objectPosition: "bottom center",
                    transform: `rotate(${Math.sin((frame - 690) * 0.08) * 3.2}deg)`,
                    WebkitMaskImage: "linear-gradient(to bottom, black 82%, transparent 100%)",
                    maskImage: "linear-gradient(to bottom, black 82%, transparent 100%)",
                  }}
                />
              </ForegroundSlide>

              <div
                style={{
                  position: "absolute",
                  bottom: 120,
                  padding: "16px 46px",
                  borderRadius: 999,
                  backgroundColor: "rgba(127, 29, 29, 0.96)",
                  border: "4px solid #FF3B30",
                  boxShadow: "0 18px 38px rgba(0,0,0,0.82)",
                }}
              >
                <span
                  style={{
                    fontFamily: montserratFont,
                    fontWeight: 900,
                    fontSize: 48,
                    color: "#FFFFFF",
                  }}
                >
                  SUDDEN BLACKOUT
                </span>
              </div>
            </div>
          )}
        </div>
      )}

      {/* PART C: MASSIVE DOCTOR PORTRAIT + BOLD CLINICAL CASE NOTE (942..1126) */}
      {partCVisible && (
        <div style={{ position: "absolute", inset: 0, zIndex: 45 }}>
          <div style={{ position: "absolute", top: 410, right: 36, zIndex: 42 }}>
            <PinnedCard
              variant="cream-note"
              title="DIAGNOSIS"
              accentColor="#FF3B30"
              width={640}
              rotate={2}
              delayFrames={946}
              lineStaggerFrames={10}
              lines={[
                "CO BLOCKS OXYGEN 200x",
                "SILENT BRAIN HYPOXIA",
                "ZERO WARNING SYMPTOMS",
              ]}
            />
          </div>

          <div
            style={{
              position: "absolute",
              left: -55,
              bottom: 220,
              zIndex: 46,
            }}
          >
            <ForegroundSlide from="bottom-left" delayFrames={956} distance={420} idleFloatPx={4}>
              <Img
                src={staticFile("gas-geyser/prop-doctor.png")}
                style={{
                  width: 650,
                  height: 1040,
                  objectFit: "contain",
                  objectPosition: "bottom center",
                  WebkitMaskImage: "linear-gradient(to bottom, black 82%, transparent 100%)",
                  maskImage: "linear-gradient(to bottom, black 82%, transparent 100%)",
                }}
              />
            </ForegroundSlide>
          </div>

          <div style={{ position: "absolute", top: 1245, right: 42, zIndex: 55 }}>
            <RubberStamp
              text="GAS GEYSER SYNDROME"
              delayFrames={medicalStampStart}
              color="#FF3B30"
              rotate={-4}
              fontSize={58}
            />
          </div>
        </div>
      )}
    </SceneStage>
  );
};
