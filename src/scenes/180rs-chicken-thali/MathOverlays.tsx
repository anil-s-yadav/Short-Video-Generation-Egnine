import React from "react";
import { Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { HINDI_FONT_FAMILY } from "./fonts";
import { SAFE_CARD_LEFT, SAFE_CARD_WIDTH } from "./SecretChecklist";
import { CUE_FRAMES, SCENE_BEATS } from "./timeline";

const COLORS = {
  glassBg: "rgba(10, 18, 28, 0.76)",
  glassBorder: "rgba(255, 255, 255, 0.16)",
  gold: "#FACC15",
  red: "#FF3B30",
  green: "#22C55E",
  white: "#FFFFFF",
};

const GLASS_CARD_BASE: React.CSSProperties = {
  backgroundColor: COLORS.glassBg,
  backdropFilter: "blur(14px)",
  WebkitBackdropFilter: "blur(14px)",
  border: `1.5px solid ${COLORS.glassBorder}`,
  borderRadius: 20,
  boxShadow: "0 14px 36px rgba(0, 0, 0, 0.56)",
};

/**
 * Scene-by-scene foreground HUD & math overlays strictly inside YouTube Shorts safe zones.
 */
export const MathOverlays: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const s1 = SCENE_BEATS[0];
  const s2 = SCENE_BEATS[1];
  const s3 = SCENE_BEATS[2];
  const s4 = SCENE_BEATS[3];
  const s5 = SCENE_BEATS[4];
  const s6 = SCENE_BEATS[5];
  const s7 = SCENE_BEATS[6];
  const s8 = SCENE_BEATS[7];

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        zIndex: 42,
        pointerEvents: "none",
      }}
    >
      {/* ================= SCENE 1: ₹380 -> RED SLASH + ₹180 UNLIMITED?! ================= */}
      {frame >= CUE_FRAMES.price380Frame && frame <= s1.end && (
        <div
          style={{
            position: "absolute",
            top: 175,
            left: SAFE_CARD_LEFT,
            width: SAFE_CARD_WIDTH,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 18,
          }}
        >
          {/* ₹380 Pill with animated diagonal red slash on ₹180 */}
          {(() => {
            const pop380 = spring({
              frame: frame - CUE_FRAMES.price380Frame,
              fps,
              config: { damping: 14, stiffness: 220 },
            });
            const hasSlash = frame >= CUE_FRAMES.price180Frame;
            const slashProgress = hasSlash
              ? interpolate(frame, [CUE_FRAMES.price180Frame, CUE_FRAMES.price180Frame + 6], [0, 1], {
                  extrapolateLeft: "clamp",
                  extrapolateRight: "clamp",
                })
              : 0;
            const dim380 = hasSlash
              ? interpolate(frame, [CUE_FRAMES.price180Frame, CUE_FRAMES.price180Frame + 6], [1, 0.58], {
                  extrapolateLeft: "clamp",
                  extrapolateRight: "clamp",
                })
              : 1;
            const scale380 =
              interpolate(pop380, [0, 1], [0.76, 1]) *
              (hasSlash
                ? interpolate(frame, [CUE_FRAMES.price180Frame, CUE_FRAMES.price180Frame + 6], [1, 0.9], {
                    extrapolateLeft: "clamp",
                    extrapolateRight: "clamp",
                  })
                : 1);

            return (
              <div
                style={{
                  ...GLASS_CARD_BASE,
                  position: "relative",
                  padding: "12px 46px",
                  borderRadius: 999,
                  opacity: dim380,
                  transform: `scale(${scale380})`,
                }}
              >
                <span
                  style={{
                    display: "inline-block",
                    fontFamily: HINDI_FONT_FAMILY,
                    fontWeight: 900,
                    fontSize: 64,
                    lineHeight: 1.35,
                    padding: "4px 6px",
                    color: COLORS.white,
                  }}
                >
                  ₹380
                </span>

                {/* Animated Diagonal Red Slash */}
                {hasSlash && (
                  <svg
                    width="240"
                    height="110"
                    viewBox="0 0 240 110"
                    style={{
                      position: "absolute",
                      inset: 0,
                      margin: "auto",
                      overflow: "visible",
                    }}
                  >
                    <line
                      x1="18"
                      y1="88"
                      x2="222"
                      y2="22"
                      stroke={COLORS.red}
                      strokeWidth="12"
                      strokeLinecap="round"
                      strokeDasharray="240"
                      strokeDashoffset={240 * (1 - slashProgress)}
                      style={{ filter: "drop-shadow(0 0 10px rgba(255, 59, 48, 0.85))" }}
                    />
                  </svg>
                )}
              </div>
            );
          })()}

          {/* ₹180 UNLIMITED?! Glowing Gold Pill */}
          {frame >= CUE_FRAMES.price180Frame && (() => {
            const rel180 = frame - CUE_FRAMES.price180Frame;
            const pop180 = spring({
              frame: rel180,
              fps,
              config: { damping: 14, stiffness: 220 },
            });
            const pulseGlow = 0.35 + Math.sin(rel180 * 0.25) * 0.16;
            const pulseScale = 1 + Math.sin(rel180 * 0.25) * 0.025;

            return (
              <div
                style={{
                  ...GLASS_CARD_BASE,
                  border: `2.5px solid ${COLORS.gold}`,
                  borderRadius: 999,
                  padding: "12px 40px",
                  boxShadow: `0 14px 36px rgba(0,0,0,0.6), 0 0 32px rgba(250, 204, 21, ${pulseGlow})`,
                  transform: `scale(${interpolate(pop180, [0, 1], [0.72, 1]) * pulseScale})`,
                }}
              >
                <span
                  style={{
                    display: "inline-block",
                    fontFamily: HINDI_FONT_FAMILY,
                    fontWeight: 900,
                    fontSize: 56,
                    lineHeight: 1.35,
                    padding: "4px 6px",
                    color: COLORS.gold,
                    letterSpacing: "0.5px",
                    textShadow: "0 4px 14px rgba(0, 0, 0, 0.75)",
                  }}
                >
                  ₹180 UNLIMITED?!
                </span>
              </div>
            );
          })()}
        </div>
      )}

      {/* ================= SCENE 2: ❌ मिलावट & ❌ घाटा ================= */}
      {frame >= CUE_FRAMES.milawatFrame && frame <= CUE_FRAMES.threeSecretsFrame - 2 && (
        <div
          style={{
            position: "absolute",
            top: 230,
            left: SAFE_CARD_LEFT,
            width: SAFE_CARD_WIDTH,
            display: "flex",
            justifyContent: "center",
            gap: 20,
            flexWrap: "wrap",
          }}
        >
          {[
            { label: "❌ मिलावट", enter: CUE_FRAMES.milawatFrame, exit: CUE_FRAMES.threeSecretsFrame - 8 },
            { label: "❌ घाटा", enter: CUE_FRAMES.ghataFrame, exit: CUE_FRAMES.threeSecretsFrame - 8 },
          ].map((pill) => {
            if (frame < pill.enter) return null;
            const pop = spring({
              frame: frame - pill.enter,
              fps,
              config: { damping: 14, stiffness: 220 },
            });
            const outOp = interpolate(frame, [pill.exit, pill.exit + 6], [1, 0], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            });
            const outScale = interpolate(frame, [pill.exit, pill.exit + 6], [1, 0.84], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            });

            return (
              <div
                key={pill.label}
                style={{
                  ...GLASS_CARD_BASE,
                  border: `2px solid ${COLORS.red}`,
                  borderRadius: 999,
                  padding: "12px 34px",
                  boxShadow: "0 12px 30px rgba(0,0,0,0.55), 0 0 22px rgba(255, 59, 48, 0.3)",
                  opacity: outOp,
                  transform: `scale(${interpolate(pop, [0, 1], [0.75, 1]) * outScale})`,
                }}
              >
                <span
                  style={{
                    display: "inline-block",
                    fontFamily: HINDI_FONT_FAMILY,
                    fontWeight: 900,
                    fontSize: 44,
                    lineHeight: 1.35,
                    padding: "4px 4px",
                    color: COLORS.white,
                  }}
                >
                  {pill.label}
                </span>
              </div>
            );
          })}
        </div>
      )}

      {/* ================= SCENE 3: CHICKEN KATORI RING + FIXED 🔒 STAMP ================= */}
      {frame >= CUE_FRAMES.fixedStampFrame && frame <= s3.end && (() => {
        const rel = frame - CUE_FRAMES.fixedStampFrame;
        const ringDraw = interpolate(rel, [0, 12], [0, 1], { extrapolateRight: "clamp" });
        const stampSpring = spring({
          frame: Math.max(0, rel - 2),
          fps,
          config: { damping: 12, stiffness: 260, mass: 0.7 },
        });
        const stampScale = interpolate(stampSpring, [0, 1], [2.1, 1]);
        const stampOp = interpolate(rel, [1, 4], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });

        // Katori center & radius track the clip's slow push-in cleanly
        const sceneProgress = interpolate(frame, [s3.start, s3.end], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });
        const cx = 536;
        const cy = interpolate(sceneProgress, [0, 1], [1110, 1045]);
        const r = interpolate(sceneProgress, [0, 1], [268, 330]);
        const circumference = 2 * Math.PI * r;

        return (
          <>
            <svg
              width="1080"
              height="1920"
              viewBox="0 0 1080 1920"
              style={{ position: "absolute", inset: 0 }}
            >
              <circle
                cx={cx}
                cy={cy}
                r={r}
                fill="rgba(255, 59, 48, 0.08)"
                stroke={COLORS.red}
                strokeWidth="7"
                strokeDasharray="24 14"
                strokeDashoffset={circumference * (1 - ringDraw)}
                strokeLinecap="round"
                style={{
                  opacity: interpolate(rel, [0, 4], [0, 0.95], { extrapolateRight: "clamp" }),
                  filter: "drop-shadow(0 0 14px rgba(255, 59, 48, 0.72))",
                }}
              />
            </svg>

            <div
              style={{
                position: "absolute",
                top: cy - r - 58,
                left: cx - 200,
                width: 400,
                display: "flex",
                justifyContent: "center",
                opacity: stampOp,
                transform: `scale(${stampScale}) rotate(-6deg)`,
              }}
            >
              <div
                style={{
                  backgroundColor: "rgba(255, 59, 48, 0.94)",
                  border: "4px solid #FFFFFF",
                  borderRadius: 16,
                  padding: "8px 28px",
                  display: "flex",
                  alignItems: "center",
                  gap: 12,
                  boxShadow: "0 14px 34px rgba(0, 0, 0, 0.72), 0 0 26px rgba(255, 59, 48, 0.6)",
                }}
              >
                <span
                  style={{
                    display: "inline-block",
                    fontFamily: HINDI_FONT_FAMILY,
                    fontWeight: 900,
                    fontSize: 48,
                    lineHeight: 1.35,
                    padding: "2px 2px",
                    color: COLORS.white,
                    letterSpacing: "1.5px",
                  }}
                >
                  FIXED
                </span>
                <svg width="34" height="34" viewBox="0 0 28 28" fill="none">
                  <path
                    d="M9 12V8.5C9 5.74 11.24 3.5 14 3.5C16.76 3.5 19 5.74 19 8.5V12"
                    stroke="#FFFFFF"
                    strokeWidth="2.8"
                    strokeLinecap="round"
                  />
                  <rect x="5.5" y="12" width="17" height="12.5" rx="3.5" fill="#FFFFFF" />
                  <circle cx="14" cy="18.2" r="2.1" fill="#FF3B30" />
                </svg>
              </div>
            </div>
          </>
        );
      })()}

      {/* ================= SCENE 4: 1 लीटर रस्सा = ₹15 + POINTER TO JUG ================= */}
      {frame >= CUE_FRAMES.rassa15Frame && frame <= s4.end && (() => {
        const rel = frame - CUE_FRAMES.rassa15Frame;
        const pop = spring({ frame: rel, fps, config: { damping: 14, stiffness: 220 } });
        const lineProgress = interpolate(rel, [0, 12], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: Easing.out(Easing.cubic),
        });
        const pathLen = 840;

        return (
          <>
            <div
              style={{
                position: "absolute",
                top: 410,
                left: SAFE_CARD_LEFT,
                width: SAFE_CARD_WIDTH,
                display: "flex",
                justifyContent: "flex-start",
                transform: `scale(${interpolate(pop, [0, 1], [0.78, 1])})`,
                transformOrigin: "left center",
              }}
            >
              <div
                style={{
                  ...GLASS_CARD_BASE,
                  border: `2px solid ${COLORS.gold}`,
                  padding: "14px 32px",
                  boxShadow: "0 14px 36px rgba(0,0,0,0.65), 0 0 24px rgba(250, 204, 21, 0.28)",
                }}
              >
                <span
                  style={{
                    display: "inline-block",
                    fontFamily: HINDI_FONT_FAMILY,
                    fontWeight: 900,
                    fontSize: 42,
                    lineHeight: 1.35,
                    padding: "4px 2px",
                    color: COLORS.white,
                  }}
                >
                  1 लीटर रस्सा ={" "}
                  <span style={{ color: COLORS.gold }}>₹15</span>
                </span>
              </div>
            </div>

            <svg
              width="1080"
              height="1920"
              viewBox="0 0 1080 1920"
              style={{ position: "absolute", inset: 0 }}
            >
              <defs>
                <marker id="rassaArrow" markerWidth="10" markerHeight="10" refX="7" refY="5" orient="auto">
                  <path d="M0,0 L10,5 L0,10 Z" fill="#FFFFFF" />
                </marker>
              </defs>
              <path
                d="M 410 510 Q 680 740 682 1260"
                fill="none"
                stroke="#FFFFFF"
                strokeWidth="6"
                strokeLinecap="round"
                strokeDasharray={pathLen}
                strokeDashoffset={pathLen * (1 - lineProgress)}
                markerEnd="url(#rassaArrow)"
                style={{ filter: "drop-shadow(0 4px 12px rgba(0,0,0,0.9))" }}
              />
            </svg>
          </>
        );
      })()}

      {/* ================= SCENE 5: पेट फुल मीटर (25% -> 92%) ================= */}
      {frame >= s5.start + 6 && frame <= s5.end && (() => {
        const enterSpring = spring({
          frame: frame - (s5.start + 6),
          fps,
          config: { damping: 14, stiffness: 220 },
        });
        const surgeT = interpolate(
          frame,
          [CUE_FRAMES.fullnessSurgeFrame, CUE_FRAMES.fullnessSurgeFrame + 22],
          [0, 1],
          {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: Easing.out(Easing.cubic),
          }
        );
        const pct = Math.round(interpolate(surgeT, [0, 1], [25, 92]));
        const isHigh = pct >= 70;
        const barGradient = isHigh
          ? "linear-gradient(90deg, #F59E0B 0%, #FF3B30 100%)"
          : "linear-gradient(90deg, #FACC15 0%, #F59E0B 100%)";
        const pulseGlow = isHigh ? 0.35 + Math.sin(frame * 0.45) * 0.2 : 0.12;

        return (
          <div
            style={{
              position: "absolute",
              top: 392,
              left: SAFE_CARD_LEFT,
              width: SAFE_CARD_WIDTH,
              transform: `scale(${interpolate(enterSpring, [0, 1], [0.85, 1])})`,
            }}
          >
            <div
              style={{
                ...GLASS_CARD_BASE,
                padding: "14px 24px 18px",
                border: `1.5px solid ${isHigh ? "rgba(255, 59, 48, 0.72)" : COLORS.glassBorder}`,
                boxShadow: `0 14px 32px rgba(0,0,0,0.58), 0 0 26px rgba(255, 59, 48, ${pulseGlow})`,
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginBottom: 10,
                }}
              >
                <span
                  style={{
                    display: "inline-block",
                    fontFamily: HINDI_FONT_FAMILY,
                    fontWeight: 800,
                    fontSize: 30,
                    lineHeight: 1.35,
                    padding: "2px 2px",
                    color: COLORS.white,
                  }}
                >
                  पेट फुल मीटर
                </span>
                <span
                  style={{
                    display: "inline-block",
                    fontFamily: HINDI_FONT_FAMILY,
                    fontWeight: 900,
                    fontSize: 34,
                    lineHeight: 1.35,
                    padding: "2px 4px",
                    color: isHigh ? COLORS.red : COLORS.gold,
                  }}
                >
                  {pct}%
                </span>
              </div>

              <div
                style={{
                  width: "100%",
                  height: 22,
                  borderRadius: 999,
                  backgroundColor: "rgba(255, 255, 255, 0.14)",
                  overflow: "hidden",
                  padding: 3,
                }}
              >
                <div
                  style={{
                    width: `${pct}%`,
                    height: "100%",
                    borderRadius: 999,
                    background: barGradient,
                    boxShadow: isHigh ? "0 0 16px rgba(255, 59, 48, 0.75)" : "none",
                  }}
                />
              </div>
            </div>
          </div>
        );
      })()}

      {/* ================= SCENE 6: KATORI X-RAY CALIPER ARROWS + -25% कम ग्रेवी ================= */}
      {frame >= CUE_FRAMES.caliper25Frame && frame <= s6.end && (() => {
        const rel = frame - CUE_FRAMES.caliper25Frame;
        const drawT = interpolate(rel, [0, 12], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: Easing.out(Easing.cubic),
        });
        const badgeSpring = spring({
          frame: Math.max(0, rel - 3),
          fps,
          config: { damping: 14, stiffness: 220 },
        });
        const badgePulse = 1 + Math.sin(rel * 0.35) * 0.035;

        // Track subtle zoom of the hollow dome cutaway (x ~ 504, y ~ 1040..1365)
        const s6Progress = interpolate(frame, [CUE_FRAMES.caliper25Frame, s6.end], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });
        const domeX = 504;
        const domeTopY = interpolate(s6Progress, [0, 1], [1042, 1026]);
        const domeBotY = interpolate(s6Progress, [0, 1], [1348, 1372]);
        const midY = (domeTopY + domeBotY) / 2;
        const curTop = interpolate(drawT, [0, 1], [midY, domeTopY]);
        const curBot = interpolate(drawT, [0, 1], [midY, domeBotY]);

        return (
          <>
            <svg
              width="1080"
              height="1920"
              viewBox="0 0 1080 1920"
              style={{ position: "absolute", inset: 0 }}
            >
              {/* Top & Bottom Caliper Horizontal Reference Ticks */}
              <line
                x1={domeX - 64 * drawT}
                y1={domeTopY}
                x2={domeX + 64 * drawT}
                y2={domeTopY}
                stroke={COLORS.red}
                strokeWidth="5"
                strokeLinecap="round"
                style={{ filter: "drop-shadow(0 0 8px rgba(255,59,48,0.85))" }}
              />
              <line
                x1={domeX - 104 * drawT}
                y1={domeBotY}
                x2={domeX + 104 * drawT}
                y2={domeBotY}
                stroke={COLORS.red}
                strokeWidth="5"
                strokeLinecap="round"
                style={{ filter: "drop-shadow(0 0 8px rgba(255,59,48,0.85))" }}
              />

              {/* Double-Headed Vertical Caliper Shaft + Explicit Up/Down Arrowheads */}
              <line
                x1={domeX}
                y1={curTop + 18}
                x2={domeX}
                y2={curBot - 18}
                stroke={COLORS.red}
                strokeWidth="7"
                style={{ filter: "drop-shadow(0 0 10px rgba(255,59,48,0.9))" }}
              />
              <polygon
                points={`${domeX},${curTop} ${domeX - 16},${curTop + 26} ${domeX + 16},${curTop + 26}`}
                fill={COLORS.red}
                style={{ filter: "drop-shadow(0 0 8px rgba(255,59,48,0.9))" }}
              />
              <polygon
                points={`${domeX},${curBot} ${domeX - 16},${curBot - 26} ${domeX + 16},${curBot - 26}`}
                fill={COLORS.red}
                style={{ filter: "drop-shadow(0 0 8px rgba(255,59,48,0.9))" }}
              />
            </svg>

            {/* Pulsing Red Highlight Badge right above the katori rim (clear of tracker & captions) */}
            <div
              style={{
                position: "absolute",
                top: 430,
                left: SAFE_CARD_LEFT,
                width: SAFE_CARD_WIDTH,
                display: "flex",
                justifyContent: "center",
                transform: `scale(${interpolate(badgeSpring, [0, 1], [0.75, 1]) * badgePulse})`,
              }}
            >
              <div
                style={{
                  backgroundColor: "rgba(255, 59, 48, 0.92)",
                  border: "2.5px solid #FFFFFF",
                  borderRadius: 20,
                  padding: "12px 34px",
                  boxShadow: "0 14px 36px rgba(0,0,0,0.62), 0 0 28px rgba(255, 59, 48, 0.55)",
                }}
              >
                <span
                  style={{
                    display: "inline-block",
                    fontFamily: HINDI_FONT_FAMILY,
                    fontWeight: 900,
                    fontSize: 44,
                    lineHeight: 1.35,
                    padding: "3px 4px",
                    color: COLORS.white,
                  }}
                >
                  -25% कम ग्रेवी
                </span>
              </div>
            </div>
          </>
        );
      })()}

      {/* ================= SCENE 7: LIVE RECEIPT MATH CARD ================= */}
      {frame >= CUE_FRAMES.receipt25Frame && frame <= s7.end && (() => {
        const cardSpring = spring({
          frame: frame - CUE_FRAMES.receipt25Frame,
          fps,
          config: { damping: 14, stiffness: 220 },
        });
        const showRow2 = frame >= CUE_FRAMES.receipt6Frame;
        const showRow3 = frame >= CUE_FRAMES.receipt19Frame;

        const row1Spring = spring({
          frame: frame - CUE_FRAMES.receipt25Frame,
          fps,
          config: { damping: 14, stiffness: 220 },
        });
        const row2Spring = showRow2
          ? spring({
              frame: frame - CUE_FRAMES.receipt6Frame,
              fps,
              config: { damping: 14, stiffness: 220 },
            })
          : 0;
        const dividerW = showRow3
          ? interpolate(frame, [CUE_FRAMES.receipt19Frame, CUE_FRAMES.receipt19Frame + 8], [0, 100], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            })
          : 0;
        const row3Spring = showRow3
          ? spring({
              frame: Math.max(0, frame - (CUE_FRAMES.receipt19Frame + 2)),
              fps,
              config: { damping: 12, stiffness: 240 },
            })
          : 0;

        return (
          <div
            style={{
              position: "absolute",
              top: 392,
              left: SAFE_CARD_LEFT,
              width: SAFE_CARD_WIDTH,
              transform: `scale(${interpolate(cardSpring, [0, 1], [0.88, 1])})`,
            }}
          >
            <div
              style={{
                ...GLASS_CARD_BASE,
                padding: "16px 28px",
                display: "flex",
                flexDirection: "column",
                gap: 10,
                border: showRow3
                  ? `1.5px solid rgba(34, 197, 94, 0.72)`
                  : `1.5px solid ${COLORS.glassBorder}`,
                boxShadow: showRow3
                  ? "0 16px 38px rgba(0,0,0,0.64), 0 0 28px rgba(34, 197, 94, 0.28)"
                  : "0 14px 36px rgba(0,0,0,0.56)",
              }}
            >
              {/* Row 1: छाछ / सोलकढ़ी | ₹25 */}
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  transform: `translateX(${interpolate(row1Spring, [0, 1], [-40, 0])}px)`,
                  opacity: interpolate(row1Spring, [0, 0.4], [0, 1], { extrapolateRight: "clamp" }),
                }}
              >
                <span
                  style={{
                    display: "inline-block",
                    fontFamily: HINDI_FONT_FAMILY,
                    fontWeight: 800,
                    fontSize: 32,
                    lineHeight: 1.35,
                    padding: "2px 0",
                    color: COLORS.white,
                  }}
                >
                  छाछ / सोलकढ़ी
                </span>
                <span
                  style={{
                    display: "inline-block",
                    fontFamily: HINDI_FONT_FAMILY,
                    fontWeight: 900,
                    fontSize: 36,
                    lineHeight: 1.35,
                    padding: "2px 0",
                    color: COLORS.white,
                  }}
                >
                  ₹25
                </span>
              </div>

              {/* Row 2: असली लागत | - ₹6 */}
              {showRow2 && (
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    transform: `translateX(${interpolate(row2Spring, [0, 1], [-40, 0])}px)`,
                    opacity: interpolate(row2Spring, [0, 0.4], [0, 1], { extrapolateRight: "clamp" }),
                  }}
                >
                  <span
                    style={{
                      display: "inline-block",
                      fontFamily: HINDI_FONT_FAMILY,
                      fontWeight: 800,
                      fontSize: 32,
                      lineHeight: 1.35,
                      padding: "2px 0",
                      color: "rgba(255, 255, 255, 0.88)",
                    }}
                  >
                    असली लागत
                  </span>
                  <span
                    style={{
                      display: "inline-block",
                      fontFamily: HINDI_FONT_FAMILY,
                      fontWeight: 900,
                      fontSize: 36,
                      lineHeight: 1.35,
                      padding: "2px 0",
                      color: COLORS.red,
                    }}
                  >
                    - ₹6
                  </span>
                </div>
              )}

              {/* Animated Divider + Row 3: शुद्ध मुनाफा | + ₹19 */}
              {showRow3 && (
                <>
                  <div
                    style={{
                      width: `${dividerW}%`,
                      height: 2.5,
                      backgroundColor: "rgba(255, 255, 255, 0.28)",
                      borderRadius: 2,
                    }}
                  />
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      transform: `scale(${interpolate(row3Spring, [0, 1], [0.82, 1])})`,
                      transformOrigin: "center",
                    }}
                  >
                    <span
                      style={{
                        display: "inline-block",
                        fontFamily: HINDI_FONT_FAMILY,
                        fontWeight: 900,
                        fontSize: 36,
                        lineHeight: 1.35,
                        padding: "3px 0",
                        color: COLORS.green,
                      }}
                    >
                      शुद्ध मुनाफा
                    </span>
                    <span
                      style={{
                        display: "inline-block",
                        fontFamily: HINDI_FONT_FAMILY,
                        fontWeight: 900,
                        fontSize: 44,
                        lineHeight: 1.35,
                        padding: "3px 0",
                        color: COLORS.green,
                        textShadow: "0 0 18px rgba(34, 197, 94, 0.72)",
                      }}
                    >
                      + ₹19
                    </span>
                  </div>
                </>
              )}
            </div>
          </div>
        );
      })()}

      {/* ================= SCENE 8: HERO PROFIT CARD (₹0 -> ₹80 + SEAMLESS LOOP EXIT) ================= */}
      {frame >= CUE_FRAMES.profit80Frame && frame <= s8.end && (() => {
        const rel = frame - CUE_FRAMES.profit80Frame;
        const enterSpring = spring({
          frame: rel,
          fps,
          config: { damping: 14, stiffness: 220 },
        });
        const countT = interpolate(rel, [0, 15], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: Easing.out(Easing.cubic),
        });
        const rupeeVal = Math.round(80 * countT);
        const lockBounce =
          rel >= 15 && rel <= 23
            ? interpolate(rel, [15, 18, 23], [1.1, 1.0, 1.0], { extrapolateRight: "clamp" })
            : 1;

        // Animate hero card smoothly away in the last 6 frames while keeping underlying video bright
        const isExiting = frame >= CUE_FRAMES.loopExitFrame;
        const exitOp = isExiting
          ? interpolate(frame, [CUE_FRAMES.loopExitFrame, s8.end], [1, 0], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            })
          : 1;
        const exitY = isExiting
          ? interpolate(frame, [CUE_FRAMES.loopExitFrame, s8.end], [0, -70], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            })
          : 0;
        const exitScale = isExiting
          ? interpolate(frame, [CUE_FRAMES.loopExitFrame, s8.end], [1, 0.88], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            })
          : 1;

        return (
          <div
            style={{
              position: "absolute",
              top: 210,
              left: SAFE_CARD_LEFT,
              width: SAFE_CARD_WIDTH,
              display: "flex",
              justifyContent: "center",
              opacity: exitOp,
              transform: `translateY(${exitY}px) scale(${
                interpolate(enterSpring, [0, 1], [0.76, 1]) * exitScale
              })`,
            }}
          >
            <div
              style={{
                ...GLASS_CARD_BASE,
                border: `2px solid ${COLORS.green}`,
                padding: "18px 54px 20px",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: 6,
                boxShadow: "0 18px 42px rgba(0,0,0,0.68), 0 0 38px rgba(34, 197, 94, 0.35)",
              }}
            >
              <span
                style={{
                  display: "inline-block",
                  fontFamily: HINDI_FONT_FAMILY,
                  fontWeight: 900,
                  fontSize: 108,
                  lineHeight: 1.25,
                  padding: "4px 8px",
                  color: COLORS.green,
                  textShadow: "0 0 28px rgba(34, 197, 94, 0.72), 0 6px 16px rgba(0, 0, 0, 0.8)",
                  transform: `scale(${lockBounce})`,
                }}
              >
                ₹{rupeeVal}
              </span>
              <span
                style={{
                  display: "inline-block",
                  fontFamily: HINDI_FONT_FAMILY,
                  fontWeight: 800,
                  fontSize: 34,
                  lineHeight: 1.35,
                  padding: "3px 6px",
                  color: COLORS.white,
                  letterSpacing: "0.4px",
                }}
              >
                शुद्ध बचत / हर ग्राहक
              </span>
            </div>
          </div>
        );
      })()}
    </div>
  );
};
