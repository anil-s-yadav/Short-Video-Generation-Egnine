import React from "react";
import { Check, Droplets, Fan, Home, Power, ShieldCheck, Wind } from "lucide-react";
import { Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { montserratFont } from "../../components/paper/fonts";
import {
  RubberStamp,
  SceneStage,
  SwingTag,
  TopTitle,
  WidgetSfx,
} from "../../engine";

const INTRO_TABS = [
  { num: "01", title: "INSTALL OUTSIDE", delay: 14, Icon: Home, fromLeft: true },
  { num: "02", title: "SWITCH OFF FIRST", delay: 48, Icon: Power, fromLeft: false },
  { num: "03", title: "OPEN VENTILATION", delay: 82, Icon: Fan, fromLeft: true },
];

/**
 * Scene 6 — THE 3 LIFE-SAVING RULES (~68.2s..84.8s raw / 948 frames @ 60fps)
 * Feedback fixes applied:
 * - Intro beat (Screenshot 6 fix): Sequential dynamic alternating-slide large cards (height 245px each),
 *   huge bold Montserrat 900 48px titles, sweeping border/shine glow, and zero empty bottom void!
 * - Rules 1, 2, 3: Clean thick Montserrat 900 typography without cramped tiny labels.
 */
export const Scene6_ThreeRules: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const inIntro = frame < 164;
  const inRule1 = frame >= 156 && frame < 414;
  const inRule2 = frame >= 406 && frame < 714;
  const inRule3 = frame >= 706;

  const introAlpha =
    frame < 156 ? 1 : interpolate(frame, [156, 164], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const rule1Alpha = interpolate(frame, [156, 164, 406, 414], [0, 1, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const rule2Alpha = interpolate(frame, [406, 414, 706, 714], [0, 1, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const rule3Alpha = interpolate(frame, [706, 714], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const bucketProgress = interpolate(frame, [498, 565], [0.15, 0.92], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const switchFlippedOff = frame >= 592;
  const toggleSlide = spring({
    frame: Math.max(0, frame - 592),
    fps,
    config: { damping: 14, stiffness: 240 },
  });

  const rule3Zoom = interpolate(frame, [706, 947], [1.04, 1.38], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const rule3StampStart = 830;

  return (
    <div style={{ position: "relative", width: 1080, height: 1920, overflow: "hidden", backgroundColor: "#06141B" }}>
      {INTRO_TABS.map((t, i) => (
        <WidgetSfx key={i} sfx="uiPop" from={t.delay} durationInFrames={14} volume={0.16} />
      ))}
      <WidgetSfx sfx="successDing" from={118} durationInFrames={36} volume={0.18} />
      <WidgetSfx sfx="uiPop" from={500} durationInFrames={14} volume={0.16} />
      <WidgetSfx sfx="mouseClick" from={592} durationInFrames={14} volume={0.2} />
      <WidgetSfx sfx="successDing" from={602} durationInFrames={36} volume={0.18} />

      {/* ================================================================ */}
      {/* INTRO BEAT: DYNAMIC SEQUENTIAL EMERALD CARDS (0..164)            */}
      {/* ================================================================ */}
      {inIntro && (
        <div style={{ position: "absolute", inset: 0, opacity: introAlpha }}>
          <SceneStage
            mode="macro"
            macroGradient="radial-gradient(circle at 50% 45%, #0D3B32 0%, #061E1D 58%, #030D0E 100%)"
            macroGridColor="rgba(34, 197, 94, 0.12)"
            driftMode="push-in"
            driftScaleEnd={1.06}
            transitionIn={{ type: "dissolve", frames: 8 }}
          >
            <TopTitle
              top="6.2%"
              setupFontSize={44}
              setupLine="3 LIFE-SAVING"
              punchLine="SAFETY RULES"
              emotion="success"
              delayFrames={2}
            />

            {/* Full-Height Kinetic Rule Deck (top: 430..1420 — Zero Empty Void!) */}
            <div
              style={{
                position: "absolute",
                top: 430,
                left: 64,
                right: 64,
                display: "flex",
                flexDirection: "column",
                gap: 36,
                zIndex: 40,
              }}
            >
              {/* Animated Progress Track Bar */}
              <div
                style={{
                  width: "100%",
                  height: 12,
                  borderRadius: 999,
                  backgroundColor: "rgba(255,255,255,0.1)",
                  overflow: "hidden",
                }}
              >
                <div
                  style={{
                    width: `${interpolate(frame, [0, 145], [8, 100], {
                      extrapolateLeft: "clamp",
                      extrapolateRight: "clamp",
                    })}%`,
                    height: "100%",
                    background: "linear-gradient(90deg, #22C55E 0%, #38BDF8 100%)",
                    boxShadow: "0 0 18px #22C55E",
                  }}
                />
              </div>

              {INTRO_TABS.map((tab, i) => {
                const rel = frame - tab.delay;
                if (rel < 0) return null;
                const sp = spring({
                  frame: rel,
                  fps,
                  config: { damping: 12, stiffness: 210, mass: 0.78 },
                });
                const slideDir = tab.fromLeft ? -360 : 360;
                const shinePos = interpolate((rel * 3.2) % 160, [0, 160], [-30, 130]);
                const pulse = 1 + Math.sin(rel * 0.14) * 0.015;
                const IconComp = tab.Icon;

                return (
                  <div
                    key={i}
                    style={{
                      position: "relative",
                      height: 265,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      padding: "0 36px",
                      borderRadius: 30,
                      background: "linear-gradient(135deg, rgba(15, 23, 42, 0.94) 0%, rgba(6, 78, 59, 0.45) 100%)",
                      border: "4px solid #22C55E",
                      boxShadow: "0 24px 52px rgba(0,0,0,0.72), 0 0 34px rgba(34,197,94,0.28)",
                      transform: `translateX(${interpolate(sp, [0, 1], [slideDir, 0])}px) scale(${
                        interpolate(sp, [0, 1], [0.85, 1]) * pulse
                      })`,
                      opacity: interpolate(rel, [0, 6], [0, 1], { extrapolateRight: "clamp" }),
                      overflow: "hidden",
                    }}
                  >
                    {/* Kinetic Diagonal Shine Sweep */}
                    <div
                      style={{
                        position: "absolute",
                        top: -40,
                        bottom: -40,
                        left: `${shinePos}%`,
                        width: 110,
                        background:
                          "linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.14) 50%, transparent 100%)",
                        transform: "skewX(-20deg)",
                        pointerEvents: "none",
                      }}
                    />

                    <div style={{ display: "flex", alignItems: "center", gap: 28 }}>
                      <div
                        style={{
                          width: 108,
                          height: 108,
                          borderRadius: 26,
                          backgroundColor: "#22C55E",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          flexShrink: 0,
                          boxShadow: "0 0 28px rgba(34,197,94,0.65)",
                        }}
                      >
                        <span
                          style={{
                            fontFamily: montserratFont,
                            fontWeight: 900,
                            fontSize: 52,
                            color: "#052E16",
                          }}
                        >
                          {tab.num}
                        </span>
                      </div>
                      <span
                        style={{
                          fontFamily: montserratFont,
                          fontWeight: 900,
                          fontSize: 48,
                          lineHeight: 1.06,
                          color: "#FFFFFF",
                        }}
                      >
                        {tab.title}
                      </span>
                    </div>

                    <div
                      style={{
                        width: 82,
                        height: 82,
                        borderRadius: "50%",
                        backgroundColor: "rgba(34, 197, 94, 0.2)",
                        border: "2.5px solid #22C55E",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        flexShrink: 0,
                      }}
                    >
                      <IconComp size={42} color="#22C55E" strokeWidth={2.8} />
                    </div>
                  </div>
                );
              })}
            </div>
          </SceneStage>
        </div>
      )}

      {/* ================================================================ */}
      {/* RULE 1: INSTALL OUTSIDE ON BALCONY (156..414)                    */}
      {/* ================================================================ */}
      {inRule1 && (
        <div style={{ position: "absolute", inset: 0, opacity: rule1Alpha }}>
          <SceneStage
            mode="room"
            backdropSrc="gas-geyser/bg-balcony-geyser.png"
            lightingPreset="morning-sunbeam"
            lightingIntensity={0.65}
            driftMode="push-in"
            driftScaleEnd={1.06}
          >
            <TopTitle
              top="6.2%"
              setupFontSize={44}
              setupLine="RULE 01"
              punchLine="INSTALL OUTSIDE"
              emotion="success"
              delayFrames={160}
            />

            {frame >= 175 && (
              <div
                style={{
                  position: "absolute",
                  top: 405,
                  left: 192,
                  width: 222,
                  height: 515,
                  borderRadius: 24,
                  border: "6px solid #22C55E",
                  boxShadow: "0 0 38px rgba(34, 197, 94, 0.78), inset 0 0 24px rgba(34, 197, 94, 0.25)",
                  opacity: interpolate(frame, [175, 192], [0, 1], { extrapolateRight: "clamp" }),
                  zIndex: 35,
                }}
              >
                <div
                  style={{
                    position: "absolute",
                    top: -24,
                    left: "50%",
                    transform: "translateX(-50%)",
                    width: 52,
                    height: 52,
                    borderRadius: "50%",
                    backgroundColor: "#22C55E",
                    border: "3px solid #FFFFFF",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Check size={30} color="#FFFFFF" strokeWidth={3.5} />
                </div>
              </div>
            )}

            <div style={{ position: "absolute", top: 610, right: 80, zIndex: 42 }}>
              <SwingTag
                text="OUTSIDE ONLY ✓"
                variant="hanging"
                tagColor="#DCFCE7"
                textColor="#052E16"
                accentColor="#22C55E"
                stemLength={85}
                delayFrames={195}
              />
            </div>
          </SceneStage>
        </div>
      )}

      {/* ================================================================ */}
      {/* RULE 2: FILL BUCKET -> SWITCH OFF GEYSER (406..714)              */}
      {/* ================================================================ */}
      {inRule2 && (
        <div style={{ position: "absolute", inset: 0, opacity: rule2Alpha }}>
          <SceneStage
            mode="room"
            backdropSrc="gas-geyser/bg-bucket-vent.png"
            lightingPreset="morning-sunbeam"
            lightingIntensity={0.45}
            driftMode="push-in"
            driftScaleEnd={1.06}
            focusWindow={[425, 714]}
            blurMaxPx={7}
          >
            <TopTitle
              top="6.2%"
              setupFontSize={44}
              setupLine="RULE 02"
              punchLine="FILL & SWITCH OFF"
              emotion="solution"
              delayFrames={412}
            />

            <div
              style={{
                position: "absolute",
                top: 490,
                left: 64,
                right: 64,
                display: "flex",
                flexDirection: "column",
                gap: 36,
                zIndex: 45,
              }}
            >
              {frame >= 496 && (
                <div
                  style={{
                    height: 205,
                    padding: "0 36px",
                    borderRadius: 28,
                    backgroundColor: "rgba(15, 23, 42, 0.94)",
                    border: "4px solid #38BDF8",
                    boxShadow: "0 22px 48px rgba(0,0,0,0.75)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 20,
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
                    <div
                      style={{
                        position: "relative",
                        width: 96,
                        height: 96,
                        borderRadius: 22,
                        backgroundColor: "#091526",
                        border: "3px solid #38BDF8",
                        overflow: "hidden",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        flexShrink: 0,
                      }}
                    >
                      <div
                        style={{
                          position: "absolute",
                          bottom: 0,
                          left: 0,
                          right: 0,
                          height: `${bucketProgress * 100}%`,
                          backgroundColor: "rgba(56, 189, 248, 0.48)",
                        }}
                      />
                      <Droplets size={44} color="#FFFFFF" strokeWidth={2.6} style={{ zIndex: 2 }} />
                    </div>
                    <span
                      style={{
                        fontFamily: montserratFont,
                        fontWeight: 900,
                        fontSize: 50,
                        color: "#FFFFFF",
                      }}
                    >
                      1. FILL BUCKET
                    </span>
                  </div>
                  <ShieldCheck size={52} color="#22C55E" />
                </div>
              )}

              {frame >= 575 && (
                <div
                  style={{
                    height: 215,
                    padding: "0 36px",
                    borderRadius: 28,
                    backgroundColor: switchFlippedOff ? "rgba(6, 78, 59, 0.96)" : "rgba(15, 23, 42, 0.94)",
                    border: `4px solid ${switchFlippedOff ? "#22C55E" : "#FF3B30"}`,
                    boxShadow: "0 22px 48px rgba(0,0,0,0.78)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 18,
                  }}
                >
                  <span
                    style={{
                      fontFamily: montserratFont,
                      fontWeight: 900,
                      fontSize: 48,
                      color: "#FFFFFF",
                      lineHeight: 1.08,
                    }}
                  >
                    2. SWITCH OFF GEYSER
                  </span>

                  <div
                    style={{
                      width: 164,
                      height: 76,
                      borderRadius: 999,
                      backgroundColor: switchFlippedOff ? "#22C55E" : "#FF3B30",
                      border: "3.5px solid #FFFFFF",
                      padding: 6,
                      display: "flex",
                      alignItems: "center",
                      position: "relative",
                      flexShrink: 0,
                    }}
                  >
                    <span
                      style={{
                        position: "absolute",
                        left: switchFlippedOff ? 20 : undefined,
                        right: switchFlippedOff ? undefined : 20,
                        fontFamily: montserratFont,
                        fontWeight: 900,
                        fontSize: 30,
                        color: "#FFFFFF",
                      }}
                    >
                      {switchFlippedOff ? "OFF" : "ON"}
                    </span>
                    <div
                      style={{
                        width: 58,
                        height: 58,
                        borderRadius: "50%",
                        backgroundColor: "#FFFFFF",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        transform: `translateX(${interpolate(toggleSlide, [0, 1], [0, 88])}px)`,
                        boxShadow: "0 4px 10px rgba(0,0,0,0.45)",
                      }}
                    >
                      <Power size={28} color={switchFlippedOff ? "#16A34A" : "#DC2626"} strokeWidth={3} />
                    </div>
                  </div>
                </div>
              )}
            </div>
          </SceneStage>
        </div>
      )}

      {/* ================================================================ */}
      {/* RULE 3: OPEN VENT & EXHAUST (706..947)                           */}
      {/* ================================================================ */}
      {inRule3 && (
        <div style={{ position: "absolute", inset: 0, opacity: rule3Alpha }}>
          <SceneStage
            mode="room"
            driftMode="push-in"
            driftScaleEnd={1.03}
            shakeAtFrame={rule3StampStart + 6}
            shakeMagnitude={2.5}
            transitionOut={{ type: "dissolve", frames: 8 }}
          >
            <div
              style={{
                position: "absolute",
                inset: 0,
                transform: `scale(${rule3Zoom})`,
                transformOrigin: "68% 28%",
              }}
            >
              <Img
                src={staticFile("gas-geyser/bg-bucket-vent.png")}
                style={{ width: "100%", height: "100%", objectFit: "cover" }}
              />
            </div>

            <TopTitle
              top="6.2%"
              setupFontSize={42}
              setupLine="RULE 03"
              punchLine="OPEN VENT & EXHAUST"
              emotion="solution"
              delayFrames={712}
            />

            <div
              style={{
                position: "absolute",
                top: 445,
                left: 0,
                right: 0,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: 28,
                zIndex: 42,
              }}
            >
              <svg width="800" height="240" viewBox="0 0 800 240">
                {[0, 1, 2].map((lane) => {
                  const yBase = 55 + lane * 66;
                  const dash = (frame * 6 + lane * 45) % 240;
                  return (
                    <g key={lane}>
                      <path
                        d={`M 90 ${yBase + 40} Q 345 ${yBase - 20} 690 ${yBase - 25}`}
                        fill="none"
                        stroke="#38BDF8"
                        strokeWidth="10"
                        strokeLinecap="round"
                        strokeDasharray="36 28"
                        strokeDashoffset={-dash}
                      />
                      <polygon
                        points={`714,${yBase - 25} 676,${yBase - 44} 676,${yBase - 6}`}
                        fill="#22C55E"
                      />
                    </g>
                  );
                })}
              </svg>

              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 18,
                  padding: "18px 34px",
                  borderRadius: 999,
                  backgroundColor: "rgba(15, 23, 42, 0.92)",
                  border: "3px solid #38BDF8",
                  boxShadow: "0 18px 38px rgba(0,0,0,0.7)",
                }}
              >
                <div style={{ transform: `rotate(${frame * 12}deg)` }}>
                  <Fan size={44} color="#38BDF8" strokeWidth={2.8} />
                </div>
                <span
                  style={{
                    fontFamily: montserratFont,
                    fontWeight: 900,
                    fontSize: 34,
                    color: "#FFFFFF",
                  }}
                >
                  FRESH AIRFLOW
                </span>
                <Wind size={38} color="#22C55E" strokeWidth={2.8} />
              </div>
            </div>

            <div
              style={{
                position: "absolute",
                top: 980,
                left: "50%",
                transform: "translateX(-50%)",
                zIndex: 52,
              }}
            >
              <RubberStamp
                text="KEEP VENT OPEN ✓"
                delayFrames={rule3StampStart}
                color="#22C55E"
                rotate={-5}
                fontSize={62}
              />
            </div>
          </SceneStage>
        </div>
      )}
    </div>
  );
};
