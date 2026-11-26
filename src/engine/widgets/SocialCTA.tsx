import React from "react";
import { Check, MessageCircle, MousePointer2, Send } from "lucide-react";
import { Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { antonFont, bebasFont, montserratFont } from "../../components/paper/fonts";
import { WidgetSfx } from "../audio/sfxMap";

export interface PolaroidOption {
  label: string;
  tag?: string;
  imageSrc?: string;
  accentColor?: string;
}

export interface SocialCTAProps {
  /** Optional 2-option side-by-side polaroid cards */
  polaroids?: {
    left: PolaroidOption;
    right: PolaroidOption;
    startFrame?: number;
  };
  /** Optional animated comment input pill with typewriter effect */
  commentPill?: {
    promptText: string;
    startFrame?: number;
  };
  /** Optional WhatsApp community group pop-up */
  whatsappPopup?: {
    groupName: string;
    message: string;
    timeLabel?: string;
    startFrame?: number;
  };
  /** Optional Follow -> Following pill with radial ring burst */
  followPill?: {
    handle?: string;
    startFrame?: number;
    clickDelayFrames?: number;
  };
  enableSfx?: boolean;
  sfxVolume?: number;
  style?: React.CSSProperties;
}

const resolveSrc = (src: string): string => {
  const trimmed = src.trim();
  if (/^https?:\/\//i.test(trimmed) || trimmed.startsWith("/")) return trimmed;
  return staticFile(trimmed);
};

/**
 * Interactive Social Engagement Suite:
 * 1. 2-Option Polaroid Cards
 * 2. Animated Comment Pill (with typing.mp3 foley)
 * 3. WhatsApp Group Pop-up (with notif-pop.mp3 foley)
 * 4. Follow -> Following Pill with Cursor Click & Ring Burst (mouse-click.mp3 + chime.mp3)
 */
export const SocialCTA: React.FC<SocialCTAProps> = ({
  polaroids,
  commentPill,
  whatsappPopup,
  followPill,
  enableSfx = true,
  sfxVolume,
  style,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Compute SFX timings cleanly
  const commentStart = commentPill?.startFrame ?? 16;
  const waStart = whatsappPopup?.startFrame ?? 36;
  const followStart = followPill?.startFrame ?? 22;
  const followClickOffset = followPill?.clickDelayFrames ?? 32;
  const followClickFrame = followStart + followClickOffset;

  // Typing clicks (up to 4 subtle key taps during typewriter animation)
  const typingSfxFrames: number[] = [];
  if (enableSfx && commentPill) {
    for (let i = 0; i < 4; i++) {
      typingSfxFrames.push(commentStart + 8 + i * 7);
    }
  }

  return (
    <>
      {/* Paired Social Foley SFX */}
      {polaroids && (
        <>
          <WidgetSfx
            sfx="uiPop"
            from={polaroids.startFrame ?? 0}
            enabled={enableSfx}
            volume={sfxVolume}
          />
          <WidgetSfx
            sfx="uiPop"
            from={(polaroids.startFrame ?? 0) + 12}
            enabled={enableSfx}
            volume={sfxVolume}
          />
        </>
      )}

      {typingSfxFrames.map((f, i) => (
        <WidgetSfx
          key={i}
          sfx="typing"
          from={f}
          durationInFrames={10}
          enabled={enableSfx}
          volume={sfxVolume !== undefined ? sfxVolume * 0.8 : undefined}
        />
      ))}

      {whatsappPopup && (
        <WidgetSfx
          sfx="notifPop"
          from={waStart}
          enabled={enableSfx}
          volume={sfxVolume}
        />
      )}

      {followPill && (
        <>
          <WidgetSfx
            sfx="mouseClick"
            from={followClickFrame}
            enabled={enableSfx}
            volume={sfxVolume}
          />
          <WidgetSfx
            sfx="chime"
            from={followClickFrame + 3}
            enabled={enableSfx}
            volume={sfxVolume}
          />
        </>
      )}

      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 24,
          width: "100%",
          ...style,
        }}
      >
        {/* 1. 2-Option Polaroid Cards */}
        {polaroids && (() => {
          const pStart = polaroids.startFrame ?? 0;
          const sLeft = spring({
            frame: Math.max(0, frame - pStart),
            fps,
            config: { damping: 12, stiffness: 195 },
          });
          const sRight = spring({
            frame: Math.max(0, frame - (pStart + 12)),
            fps,
            config: { damping: 12, stiffness: 195 },
          });

          const renderCard = (opt: PolaroidOption, sp: number, tilt: number, visible: boolean) => {
            if (!visible) return null;
            const accent = opt.accentColor || "#FFAE00";
            return (
              <div
                style={{
                  width: 340,
                  backgroundColor: "#F8FAFC",
                  padding: "14px 14px 20px",
                  borderRadius: 12,
                  boxShadow: "0 22px 44px rgba(0,0,0,0.72)",
                  transform: `scale(${interpolate(sp, [0, 1], [0.75, 1])}) rotate(${tilt}deg)`,
                  opacity: sp,
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                }}
              >
                <div
                  style={{
                    width: "100%",
                    height: 230,
                    backgroundColor: "#0F172A",
                    borderRadius: 6,
                    overflow: "hidden",
                    position: "relative",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  {opt.imageSrc ? (
                    <Img
                      src={resolveSrc(opt.imageSrc)}
                      style={{ width: "100%", height: "100%", objectFit: "cover" }}
                    />
                  ) : (
                    <span
                      style={{
                        fontFamily: antonFont,
                        fontSize: 64,
                        color: accent,
                      }}
                    >
                      {opt.tag || "?"}
                    </span>
                  )}
                  {opt.tag && (
                    <div
                      style={{
                        position: "absolute",
                        top: 10,
                        left: 10,
                        padding: "2px 12px",
                        borderRadius: 6,
                        backgroundColor: accent,
                        fontFamily: bebasFont,
                        fontSize: 22,
                        letterSpacing: "2px",
                        color: "#090D16",
                      }}
                    >
                      {opt.tag}
                    </div>
                  )}
                </div>
                <span
                  style={{
                    marginTop: 12,
                    fontFamily: `${antonFont}, Impact, sans-serif`,
                    fontSize: 32,
                    letterSpacing: "1px",
                    color: "#0F172A",
                    textTransform: "uppercase",
                    textAlign: "center",
                  }}
                >
                  {opt.label}
                </span>
              </div>
            );
          };

          return (
            <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 36 }}>
              {renderCard(polaroids.left, sLeft, -5, frame >= pStart)}
              {renderCard(polaroids.right, sRight, 5, frame >= pStart + 12)}
            </div>
          );
        })()}

        {/* 2. Animated Comment Pill */}
        {commentPill && frame >= commentStart && (() => {
          const rel = frame - commentStart;
          const enter = spring({
            frame: rel,
            fps,
            config: { damping: 14, stiffness: 200 },
          });
          const charsVisible = Math.min(
            commentPill.promptText.length,
            Math.floor(interpolate(rel, [6, 38], [0, commentPill.promptText.length], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            }))
          );
          const cursorOn = Math.floor(frame / 15) % 2 === 0;

          return (
            <div
              style={{
                width: 680,
                padding: "16px 24px",
                borderRadius: 999,
                backgroundColor: "rgba(255, 255, 255, 0.96)",
                boxShadow: "0 18px 36px rgba(0,0,0,0.6)",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 16,
                transform: `scale(${interpolate(enter, [0, 1], [0.85, 1])})`,
                opacity: enter,
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                <MessageCircle size={30} color="#0F172A" strokeWidth={2.5} />
                <span
                  style={{
                    fontFamily: montserratFont,
                    fontSize: 28,
                    fontWeight: 800,
                    color: "#0F172A",
                  }}
                >
                  {commentPill.promptText.slice(0, charsVisible)}
                  <span style={{ opacity: cursorOn ? 1 : 0, color: "#2563EB" }}>|</span>
                </span>
              </div>
              <div
                style={{
                  width: 48,
                  height: 48,
                  borderRadius: "50%",
                  backgroundColor: "#2563EB",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Send size={22} color="#FFFFFF" />
              </div>
            </div>
          );
        })()}

        {/* 3. WhatsApp Group Pop-up */}
        {whatsappPopup && frame >= waStart && (() => {
          const rel = frame - waStart;
          const enter = spring({
            frame: rel,
            fps,
            config: { damping: 12, stiffness: 210 },
          });

          return (
            <div
              style={{
                width: 680,
                padding: "16px 24px",
                borderRadius: 22,
                backgroundColor: "#0B141A",
                border: "2px solid #22C55E",
                boxShadow: "0 20px 40px rgba(0,0,0,0.7), 0 0 24px rgba(34,197,94,0.28)",
                display: "flex",
                alignItems: "center",
                gap: 18,
                transform: `translateY(${interpolate(enter, [0, 1], [34, 0])}px) scale(${interpolate(
                  enter,
                  [0, 1],
                  [0.9, 1]
                )})`,
                opacity: enter,
              }}
            >
              <div
                style={{
                  width: 60,
                  height: 60,
                  borderRadius: "50%",
                  backgroundColor: "#22C55E",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  flexShrink: 0,
                }}
              >
                <MessageCircle size={32} color="#FFFFFF" fill="#FFFFFF" />
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <span
                    style={{
                      fontFamily: montserratFont,
                      fontSize: 24,
                      fontWeight: 900,
                      color: "#22C55E",
                    }}
                  >
                    {whatsappPopup.groupName}
                  </span>
                  <span
                    style={{
                      fontFamily: montserratFont,
                      fontSize: 18,
                      color: "#94A3B8",
                    }}
                  >
                    {whatsappPopup.timeLabel || "NOW"}
                  </span>
                </div>
                <div
                  style={{
                    marginTop: 4,
                    fontFamily: montserratFont,
                    fontSize: 22,
                    fontWeight: 700,
                    color: "#F8FAFC",
                  }}
                >
                  {whatsappPopup.message}
                </div>
              </div>
            </div>
          );
        })()}

        {/* 4. Follow -> Following Pill with Cursor Click & Ring Burst */}
        {followPill && frame >= followStart && (() => {
          const rel = frame - followStart;
          const enter = spring({
            frame: rel,
            fps,
            config: { damping: 13, stiffness: 210 },
          });
          const isClicked = frame >= followClickFrame;
          const clickRel = frame - followClickFrame;

          // Cursor glide in before click
          const cursorP = interpolate(rel, [4, Math.max(5, followClickOffset)], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          });
          const cursorX = interpolate(cursorP, [0, 1], [150, 22]);
          const cursorY = interpolate(cursorP, [0, 1], [90, 18]);

          // Click press dip + rebound
          const btnScale = isClicked
            ? interpolate(clickRel, [0, 4, 12], [0.9, 1.12, 1.0], {
                extrapolateRight: "clamp",
              })
            : 1;

          // Expanding Ring Burst on click
          const ringScale = isClicked
            ? interpolate(clickRel, [0, 26], [0.75, 2.35], { extrapolateRight: "clamp" })
            : 0;
          const ringOpacity = isClicked
            ? interpolate(clickRel, [0, 6, 26], [0, 0.9, 0], { extrapolateRight: "clamp" })
            : 0;

          return (
            <div
              style={{
                position: "relative",
                display: "inline-flex",
                alignItems: "center",
                gap: 20,
                padding: "12px 16px 12px 26px",
                borderRadius: 999,
                backgroundColor: "rgba(15, 23, 42, 0.9)",
                border: "2px solid rgba(255,255,255,0.16)",
                boxShadow: "0 20px 44px rgba(0,0,0,0.68)",
                transform: `scale(${interpolate(enter, [0, 1], [0.85, 1])})`,
                opacity: enter,
              }}
            >
              {followPill.handle && (
                <span
                  style={{
                    fontFamily: montserratFont,
                    fontSize: 26,
                    fontWeight: 800,
                    color: "#F8FAFC",
                  }}
                >
                  {followPill.handle}
                </span>
              )}

              {/* Follow -> Following Pill */}
              <div style={{ position: "relative" }}>
                {/* Radial Ring Burst */}
                {ringOpacity > 0.01 && (
                  <div
                    style={{
                      position: "absolute",
                      inset: -6,
                      borderRadius: 999,
                      border: "4px solid #22C55E",
                      transform: `scale(${ringScale})`,
                      opacity: ringOpacity,
                      pointerEvents: "none",
                    }}
                  />
                )}

                <div
                  style={{
                    padding: "14px 36px",
                    borderRadius: 999,
                    backgroundColor: isClicked ? "#22C55E" : "#FF3B30",
                    boxShadow: isClicked
                      ? "0 0 28px rgba(34,197,94,0.6)"
                      : "0 0 24px rgba(255,59,48,0.5)",
                    transform: `scale(${btnScale})`,
                    display: "flex",
                    alignItems: "center",
                    gap: 10,
                  }}
                >
                  {isClicked && <Check size={28} color="#FFFFFF" strokeWidth={3.5} />}
                  <span
                    style={{
                      fontFamily: `${antonFont}, Impact, sans-serif`,
                      fontSize: 34,
                      letterSpacing: "2px",
                      color: "#FFFFFF",
                      textTransform: "uppercase",
                    }}
                  >
                    {isClicked ? "FOLLOWING" : "FOLLOW"}
                  </span>
                </div>

                {/* Animated Mouse Pointer */}
                <div
                  style={{
                    position: "absolute",
                    right: 12,
                    bottom: -14,
                    transform: `translate3d(${cursorX}px, ${cursorY}px, 0) scale(${
                      isClicked && clickRel < 8 ? 0.84 : 1
                    })`,
                    opacity: isClicked
                      ? interpolate(clickRel, [12, 24], [1, 0], {
                          extrapolateLeft: "clamp",
                          extrapolateRight: "clamp",
                        })
                      : 1,
                    filter: "drop-shadow(0 6px 10px rgba(0,0,0,0.75))",
                    pointerEvents: "none",
                  }}
                >
                  <MousePointer2 size={44} color="#FFFFFF" fill="#0F172A" strokeWidth={2} />
                </div>
              </div>
            </div>
          );
        })()}
      </div>
    </>
  );
};
