import React from "react";
import { EyeOff, Wind } from "lucide-react";
import { Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { montserratFont } from "../../components/paper/fonts";
import {
  CircularPiP,
  ForegroundSlide,
  LaserScanReveal,
  SceneStage,
  TopTitle,
  WidgetSfx,
} from "../../engine";

const STEAM_WISPS = Array.from({ length: 12 }, (_, i) => ({
  id: i,
  x: 70 + ((i * 87) % 940),
  baseY: 500 + ((i * 157) % 860),
  size: 190 + (i % 4) * 55,
  speed: 1.7 + (i % 3) * 0.55,
}));

const CO_PARTICLES = Array.from({ length: 28 }, (_, i) => ({
  id: i,
  x: 56 + ((i * 149) % 840),
  y: 48 + ((i * 131) % 620),
  r: 22 + (i % 3) * 6,
  phase: i * 0.7,
}));

/**
 * Scene 4 — THE INVISIBLE STEAM TRAP (~35.5s..48.5s raw / 741 frames @ 60fps)
 * Feedback fixes applied:
 * - Bigger clean COLORLESS / ODORLESS cards (zero tiny congested subtitle text)
 * - Huge LaserScanReveal (960x820) filling full stage height ("ONLY STEAM?" bold clean prompt)
 * - Bigger dizzy person cutout (640x990) + Lungs CircularPiP (460px)
 * - Animated crimson Bloodstream Artery Channel right below Lungs showing CO dissolving into flowing blood!
 */
export const Scene4_InvisibleSteam: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const popLeft = spring({
    frame: Math.max(0, frame - 118),
    fps,
    config: { damping: 13, stiffness: 205 },
  });
  const popRight = spring({
    frame: Math.max(0, frame - 215),
    fps,
    config: { damping: 13, stiffness: 205 },
  });

  const pipActive = frame >= 475;
  const laserOpacity = pipActive
    ? interpolate(frame, [475, 495], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })
    : 1;

  const bloodEnter = spring({
    frame: Math.max(0, frame - 515),
    fps,
    config: { damping: 13, stiffness: 190 },
  });

  return (
    <SceneStage
      mode="room"
      backdropSrc="gas-geyser/bg-bathroom-steamy.png"
      lightingPreset="night"
      lightingIntensity={0.44}
      driftMode="push-in"
      driftScaleEnd={1.06}
      focusWindow={[270, 740]}
      blurMaxPx={7}
      transitionIn={{ type: "dissolve", frames: 8 }}
      transitionOut={{ type: "dissolve", frames: 8 }}
    >
      <WidgetSfx sfx="pinClick" from={118} durationInFrames={16} volume={0.16} />
      <WidgetSfx sfx="pinClick" from={215} durationInFrames={16} volume={0.16} />
      <WidgetSfx sfx="uiPop" from={515} durationInFrames={16} volume={0.16} />

      <TopTitle
        top="6.2%"
        setupFontSize={42}
        setupLine="LOOKS LIKE STEAM"
        punchLine="INVISIBLE POISON"
        emotion="danger"
        delayFrames={4}
      />

      {/* Rising Atmospheric White Steam Wisps */}
      <div style={{ position: "absolute", inset: 0, pointerEvents: "none", zIndex: 22 }}>
        {STEAM_WISPS.map((wisp) => {
          const driftY = (frame * wisp.speed) % 480;
          const cy = wisp.baseY - driftY;
          const sway = Math.sin(frame * 0.04 + wisp.id) * 24;
          const alpha = 0.24 * Math.sin((driftY / 480) * Math.PI);
          return (
            <div
              key={wisp.id}
              style={{
                position: "absolute",
                left: wisp.x + sway,
                top: cy,
                width: wisp.size,
                height: wisp.size,
                borderRadius: "50%",
                background: "radial-gradient(circle, rgba(255,255,255,0.52) 0%, transparent 72%)",
                opacity: alpha,
                filter: "blur(18px)",
              }}
            />
          );
        })}
      </div>

      {/* Big Bold Single-Focus Evidence Badges: COLORLESS & ODORLESS (Zero subtext clutter!) */}
      <div
        style={{
          position: "absolute",
          top: 405,
          left: 48,
          right: 48,
          display: "flex",
          justifyContent: "space-between",
          gap: 22,
          zIndex: 42,
        }}
      >
        {frame >= 118 && (
          <div
            style={{
              flex: 1,
              height: 118,
              padding: "0 24px",
              borderRadius: 22,
              backgroundColor: "#F8FAFC",
              border: "3px solid #38BDF8",
              boxShadow: "0 20px 42px rgba(0,0,0,0.72)",
              transform: `rotate(-2deg) scale(${interpolate(popLeft, [0, 1], [0.75, 1])})`,
              opacity: popLeft,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 16,
            }}
          >
            <div
              style={{
                width: 68,
                height: 68,
                borderRadius: 16,
                backgroundColor: "#0F172A",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0,
              }}
            >
              <EyeOff size={38} color="#38BDF8" strokeWidth={2.8} />
            </div>
            <span
              style={{
                fontFamily: montserratFont,
                fontWeight: 900,
                fontSize: 42,
                color: "#0F172A",
              }}
            >
              COLORLESS
            </span>
          </div>
        )}

        {frame >= 215 && (
          <div
            style={{
              flex: 1,
              height: 118,
              padding: "0 24px",
              borderRadius: 22,
              backgroundColor: "#F8FAFC",
              border: "3px solid #FFAE00",
              boxShadow: "0 20px 42px rgba(0,0,0,0.72)",
              transform: `rotate(1.8deg) scale(${interpolate(popRight, [0, 1], [0.75, 1])})`,
              opacity: popRight,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 16,
            }}
          >
            <div
              style={{
                width: 68,
                height: 68,
                borderRadius: 16,
                backgroundColor: "#0F172A",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0,
              }}
            >
              <Wind size={38} color="#FFAE00" strokeWidth={2.8} />
            </div>
            <span
              style={{
                fontFamily: montserratFont,
                fontWeight: 900,
                fontSize: 42,
                color: "#0F172A",
              }}
            >
              ODORLESS
            </span>
          </div>
        )}
      </div>

      {/* HUGE Full-Stage LaserScanReveal (top: 560..1385 — Zero Wasted Empty Space!) */}
      {frame >= 260 && laserOpacity > 0.02 && (
        <div
          style={{
            position: "absolute",
            top: 560,
            left: 0,
            right: 0,
            display: "flex",
            justifyContent: "center",
            opacity: laserOpacity,
            zIndex: 35,
          }}
        >
          <LaserScanReveal
            width={960}
            height={825}
            startFrame={285}
            durationFrames={120}
            beamColor="#22D3EE"
            underlay={
              <div
                style={{
                  width: "100%",
                  height: "100%",
                  background:
                    "radial-gradient(circle at 50% 45%, rgba(241,245,249,0.92) 0%, rgba(148,163,184,0.85) 100%)",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  border: "3px solid rgba(255,255,255,0.55)",
                  borderRadius: 24,
                }}
              >
                <span
                  style={{
                    fontFamily: montserratFont,
                    fontWeight: 900,
                    fontSize: 82,
                    color: "#0F172A",
                    textAlign: "center",
                    lineHeight: 1.08,
                  }}
                >
                  JUST STEAM?
                </span>
              </div>
            }
          >
            <div
              style={{
                position: "relative",
                width: "100%",
                height: "100%",
                backgroundColor: "#14090D",
                border: "4px solid #22D3EE",
                borderRadius: 24,
                overflow: "hidden",
              }}
            >
              <Img
                src={staticFile("gas-geyser/bg-bathroom-steamy.png")}
                style={{
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                  filter: "brightness(0.42) contrast(1.25)",
                }}
              />
              <svg width="960" height="825" viewBox="0 0 960 825" style={{ position: "absolute", inset: 0 }}>
                {CO_PARTICLES.map((pt) => {
                  const dx = Math.sin(frame * 0.06 + pt.phase) * 16;
                  const dy = Math.cos(frame * 0.05 + pt.phase * 1.4) * 14;
                  return (
                    <g key={pt.id}>
                      <circle cx={pt.x + dx} cy={pt.y + dy} r={pt.r * 1.55} fill="rgba(255, 59, 48, 0.28)" />
                      <circle
                        cx={pt.x + dx}
                        cy={pt.y + dy}
                        r={pt.r}
                        fill="#7F1D1D"
                        stroke="#FF3B30"
                        strokeWidth="3.5"
                      />
                      <text
                        x={pt.x + dx}
                        y={pt.y + dy + 8}
                        textAnchor="middle"
                        fill="#FFFFFF"
                        fontSize={Math.round(pt.r * 0.9)}
                        fontWeight="900"
                        fontFamily={montserratFont}
                      >
                        CO
                      </text>
                    </g>
                  );
                })}
              </svg>
              <div
                style={{
                  position: "absolute",
                  bottom: 24,
                  left: 28,
                  right: 28,
                  padding: "16px 28px",
                  borderRadius: 18,
                  backgroundColor: "rgba(127, 29, 29, 0.94)",
                  border: "3px solid #FF3B30",
                  display: "flex",
                  justifyContent: "center",
                  alignItems: "center",
                }}
              >
                <span
                  style={{
                    fontFamily: montserratFont,
                    fontWeight: 900,
                    fontSize: 42,
                    color: "#FFFFFF",
                  }}
                >
                  HIDDEN TOXIC CO GAS
                </span>
              </div>
            </div>
          </LaserScanReveal>
        </div>
      )}

      {/* Breath & Bloodstream Beat (475..740): Bigger Dizzy Hero Left + Lungs Top-Right + LIVE BLOODSTREAM VESSEL Bottom-Right! */}
      {pipActive && (
        <>
          {/* Larger Hero Person Filling Left Side */}
          <div
            style={{
              position: "absolute",
              left: -35,
              bottom: 250,
              zIndex: 38,
            }}
          >
            <ForegroundSlide from="bottom-left" delayFrames={475} distance={380} idleFloatPx={5}>
              <Img
                src={staticFile("gas-geyser/prop-person-dizzy.png")}
                style={{
                  width: 630,
                  height: 980,
                  objectFit: "contain",
                  objectPosition: "bottom center",
                  WebkitMaskImage: "linear-gradient(to bottom, black 82%, transparent 100%)",
                  maskImage: "linear-gradient(to bottom, black 82%, transparent 100%)",
                }}
              />
            </ForegroundSlide>
          </div>

          {/* Right Upper: Large Circular Lungs Zoom */}
          <div style={{ position: "absolute", right: 36, top: 535, zIndex: 48 }}>
            <CircularPiP
              size={455}
              borderWidth={10}
              borderColor="#FFFFFF"
              label="INHALED CO"
              labelBgColor="#FF3B30"
              delayFrames={490}
              zoomFrom={1.0}
              zoomTo={1.12}
            >
              <div
                style={{
                  position: "relative",
                  width: "100%",
                  height: "100%",
                  backgroundColor: "#0F172A",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Img
                  src={staticFile("gas-geyser/prop-lungs-3d.png")}
                  style={{ width: "86%", height: "86%", objectFit: "contain" }}
                />
                <svg width="455" height="455" viewBox="0 0 455 455" style={{ position: "absolute", inset: 0 }}>
                  {Array.from({ length: 12 }, (_, idx) => {
                    const p = (Math.max(0, frame - 490) * 0.025 + idx * 0.083) % 1;
                    const y = interpolate(p, [0, 0.45, 1], [35, 185, 315]);
                    const branch = idx % 2 === 0 ? -1 : 1;
                    const x =
                      p < 0.45
                        ? 228 + Math.sin(p * 12 + idx) * 8
                        : 228 + branch * interpolate(p, [0.45, 1], [4, 82 + (idx % 3) * 18]);
                    return (
                      <circle
                        key={idx}
                        cx={x}
                        cy={y}
                        r={9}
                        fill="#FF3B30"
                        stroke="#FCA5A5"
                        strokeWidth="2.5"
                        opacity={Math.sin(p * Math.PI)}
                      />
                    );
                  })}
                </svg>
              </div>
            </CircularPiP>
          </div>

          {/* Right Lower: Live Animated Bloodstream Channels ("ये ज़हर आपके खून में घुलता जाता है") */}
          {frame >= 515 && (
            <div
              style={{
                position: "absolute",
                right: 36,
                top: 1035,
                width: 470,
                height: 350,
                borderRadius: 28,
                backgroundColor: "rgba(32, 6, 12, 0.94)",
                border: "4px solid #FF3B30",
                boxShadow: "0 22px 46px rgba(0,0,0,0.82), 0 0 32px rgba(255,59,48,0.38)",
                overflow: "hidden",
                transform: `scale(${interpolate(bloodEnter, [0, 1], [0.82, 1])})`,
                opacity: bloodEnter,
                zIndex: 46,
              }}
            >
              {/* Animated Artery / Bloodstream Flow */}
              <svg width="470" height="275" viewBox="0 0 470 275">
                <defs>
                  <linearGradient id="vesselGrad" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#450A0A" />
                    <stop offset="50%" stopColor="#7F1D1D" />
                    <stop offset="100%" stopColor="#450A0A" />
                  </linearGradient>
                </defs>
                {/* Upper & Lower Crimson Blood Vessel Channels */}
                <path
                  d="M -20 95 Q 130 55 245 95 T 490 95"
                  fill="none"
                  stroke="#991B1B"
                  strokeWidth="74"
                  strokeLinecap="round"
                />
                <path
                  d="M -20 95 Q 130 55 245 95 T 490 95"
                  fill="none"
                  stroke="url(#vesselGrad)"
                  strokeWidth="58"
                  strokeLinecap="round"
                />
                <path
                  d="M -20 205 Q 140 240 265 200 T 490 205"
                  fill="none"
                  stroke="#991B1B"
                  strokeWidth="62"
                  strokeLinecap="round"
                />
                <path
                  d="M -20 205 Q 140 240 265 200 T 490 205"
                  fill="none"
                  stroke="#5C0E14"
                  strokeWidth="46"
                  strokeLinecap="round"
                />

                {/* Flowing Red Blood Cells Inside Vessel */}
                {Array.from({ length: 7 }, (_, i) => {
                  const p = (Math.max(0, frame - 515) * 0.016 + i * 0.14) % 1;
                  const rx = interpolate(p, [0, 1], [-30, 500]);
                  const laneY = i % 2 === 0 ? 95 + Math.sin(rx * 0.025) * 14 : 205 - Math.sin(rx * 0.02) * 12;
                  return (
                    <g key={`rbc-${i}`} transform={`translate(${rx}, ${laneY}) rotate(${(i * 25 + frame * 1.5) % 360})`}>
                      <ellipse cx="0" cy="0" rx="22" ry="14" fill="#DC2626" stroke="#FCA5A5" strokeWidth="2.5" />
                      <ellipse cx="0" cy="0" rx="10" ry="5" fill="#7F1D1D" />
                    </g>
                  );
                })}

                {/* Glowing Crimson/Amber CO Poison Molecules Flowing With Blood Cells */}
                {Array.from({ length: 8 }, (_, i) => {
                  const p = (Math.max(0, frame - 515) * 0.021 + i * 0.125) % 1;
                  const cx = interpolate(p, [0, 1], [-20, 490]);
                  const cy = i % 2 === 0 ? 92 + Math.cos(cx * 0.03) * 16 : 205 + Math.sin(cx * 0.03) * 14;
                  return (
                    <g key={`co-blood-${i}`}>
                      <circle cx={cx} cy={cy} r="15" fill="#FF3B30" stroke="#FFAE00" strokeWidth="3" />
                      <text
                        x={cx}
                        y={cy + 5}
                        textAnchor="middle"
                        fill="#FFFFFF"
                        fontSize="13"
                        fontWeight="900"
                        fontFamily={montserratFont}
                      >
                        CO
                      </text>
                    </g>
                  );
                })}
              </svg>

              {/* Bold Bottom Pill */}
              <div
                style={{
                  position: "absolute",
                  bottom: 0,
                  left: 0,
                  right: 0,
                  height: 74,
                  backgroundColor: "#991B1B",
                  borderTop: "3px solid #FF3B30",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <span
                  style={{
                    fontFamily: montserratFont,
                    fontWeight: 900,
                    fontSize: 32,
                    color: "#FFFFFF",
                  }}
                >
                  MIXES IN BLOODSTREAM
                </span>
              </div>
            </div>
          )}
        </>
      )}
    </SceneStage>
  );
};
