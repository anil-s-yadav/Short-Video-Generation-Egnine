import React from "react";
import {
  AbsoluteFill,
  Img,
  OffthreadVideo,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { montserratFont } from "../../components/paper/fonts";
import {
  FocalSpotlight,
  ImpactFlash,
  PunchZoom,
  SceneStage,
  WidgetSfx,
  WordPunch,
} from "../../engine";

/**
 * Scene 2 — Wire Falls Nearby & Grounded Panic Sprint: Cuts 3 & 4 (276..597 frames / 0:04.60–0:09.97)
 * - Cut 3 (0..179 local / 0:04.6–0:07.6): "Maan lijiye baarish mein high-voltage taar aapke paas gir jaaye"
 *   Hard-cut directly to `wire-falls-nearby.mp4` + crisp gold `11,000 VOLTS` HUD callout (~20% from top).
 * - Cut 4 (180..321 local / 0:07.6–0:10.0): "Har koi turant ulti disha mein bhaagega"
 *   `bg-rainy-road.png` panning slightly left + grounded `man-panic-run.png` (ZERO red outer glow!)
 *   positioned firmly on the wet road with soft dark elliptical contact shadow + front rain streaks + `PANIC RUN` (~24% top).
 */
export const Scene2_PanicRun: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const isCut4 = frame >= 180;

  const voltPop = spring({
    frame: Math.max(0, frame - 14),
    fps,
    config: { damping: 14, stiffness: 230, mass: 0.72 },
  });

  // Cut 4 grounded sprint right while road pans slightly left
  const cut4Frac = interpolate(frame, [180, 321], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const sprintX = interpolate(cut4Frac, [0, 1], [-340, 260]);
  const sprintBob = Math.abs(Math.sin(frame * 0.45)) * 12;
  const roadPanX = interpolate(cut4Frac, [0, 1], [32, -48]);

  return (
    <SceneStage
      mode="room"
      driftMode="push-in"
      driftScaleEnd={1.0}
      shakeAtFrame={[28, 180]}
      shakeMagnitude={3.5}
      transitionIn={{ type: "none" }}
      transitionOut={{ type: "dissolve", frames: 6 }}
    >
      <WidgetSfx sfx="electricZap" from={22} durationInFrames={22} volume={0.21} />
      <WidgetSfx sfx="softWhoosh" from={178} durationInFrames={14} volume={0.2} />

      <ImpactFlash atFrame={26} durationFrames={12} color="#22D3EE" peakOpacity={0.38} />

      {/* CUT 3 (0..179): Hard-cut to new Flow clip — wire snaps nearby & man recoils */}
      {!isCut4 && (
        <AbsoluteFill>
          <PunchZoom
            keyframes={[
              { frame: 0, scale: 1.0 },
              { frame: 179, scale: 1.07 },
            ]}
          >
            <OffthreadVideo
              src={staticFile("electric-wire/clips/wire-falls-nearby.mp4")}
              muted
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
              }}
            />
          </PunchZoom>
          <FocalSpotlight innerRadiusPct={38} edgeOpacity={0.68} />

          {/* Clean gold `11,000 VOLTS` HUD callout in upper-center safe zone (~20% top, >=12% right margin) */}
          <div
            style={{
              position: "absolute",
              top: "20%",
              left: 60,
              right: 136,
              display: "flex",
              justifyContent: "center",
              zIndex: 55,
              pointerEvents: "none",
              transform: `scale(${interpolate(voltPop, [0, 1], [0.8, 1])})`,
              opacity: interpolate(frame, [14, 20], [0, 1], { extrapolateRight: "clamp" }),
            }}
          >
            <div
              style={{
                backgroundColor: "rgba(15, 23, 42, 0.82)",
                border: "3px solid #FFAE00",
                borderRadius: 14,
                padding: "10px 28px",
                boxShadow: "0 10px 28px rgba(0,0,0,0.65)",
              }}
            >
              <span
                style={{
                  fontFamily: montserratFont,
                  fontWeight: 900,
                  fontSize: 54,
                  color: "#FFAE00",
                  letterSpacing: "0.8px",
                  textShadow: "0 3px 10px rgba(0,0,0,0.8)",
                }}
              >
                11,000 VOLTS
              </span>
            </div>
          </div>
        </AbsoluteFill>
      )}

      {/* CUT 4 (180..321): Grounded panic sprint right on wet asphalt + contact shadow + front rain */}
      {isCut4 && (
        <AbsoluteFill>
          {/* Rainy road background panning slightly left while runner sprints right */}
          <Img
            src={staticFile("electric-wire/cutouts/bg-rainy-road.png")}
            style={{
              position: "absolute",
              width: "114%",
              height: "108%",
              left: "-7%",
              top: "-4%",
              objectFit: "cover",
              transform: `translateX(${roadPanX}px)`,
            }}
          />
          <FocalSpotlight innerRadiusPct={34} edgeOpacity={0.78} tintColor="8, 12, 22" />

          {/* Soft dark elliptical contact shadow directly beneath his sneakers on wet road */}
          <div
            style={{
              position: "absolute",
              top: 1406,
              left: "50%",
              width: 390,
              height: 54,
              borderRadius: "50%",
              backgroundColor: "rgba(0, 0, 0, 0.55)",
              filter: "blur(12px)",
              transform: `translateX(calc(-50% + ${sprintX - 10}px)) scaleX(${
                1 + (12 - sprintBob) * 0.012
              })`,
              zIndex: 25,
              pointerEvents: "none",
            }}
          />

          {/* Grounded boy sprinting right — ZERO neon red glow/outline so he matches the wet road */}
          <div
            style={{
              position: "absolute",
              bottom: 382 + sprintBob,
              left: 0,
              right: 0,
              display: "flex",
              justifyContent: "center",
              transform: `translateX(${sprintX}px)`,
              zIndex: 30,
            }}
          >
            <Img
              src={staticFile("electric-wire/cutouts/man-panic-run.png")}
              style={{
                width: 780,
                height: 1040,
                objectFit: "contain",
              }}
            />
          </div>

          {/* Subtle diagonal rain streaks IN FRONT of him so he blends physically into the storm */}
          <svg
            width="1080"
            height="1920"
            viewBox="0 0 1080 1920"
            style={{ position: "absolute", inset: 0, opacity: 0.34, zIndex: 45, pointerEvents: "none" }}
          >
            {Array.from({ length: 24 }).map((_, idx) => {
              const rx = (idx * 97 + frame * 18) % 1160 - 40;
              const ry = (idx * 173 + frame * 46) % 1980 - 60;
              const len = 42 + (idx % 4) * 18;
              return (
                <line
                  key={idx}
                  x1={rx}
                  y1={ry}
                  x2={rx - 14}
                  y2={ry + len}
                  stroke="rgba(219, 234, 254, 0.65)"
                  strokeWidth={idx % 3 === 0 ? 2.5 : 1.5}
                  strokeLinecap="round"
                />
              );
            })}
          </svg>

          {/* Clean PANIC RUN HUD label inside upper-center safe zone (~24% from top, >=12% right clear) */}
          <WordPunch
            text="PANIC RUN"
            color="#FF3B30"
            fontSize={68}
            enterFrame={188}
            top="24%"
            style={{ left: 60, right: 136 }}
          />
        </AbsoluteFill>
      )}
    </SceneStage>
  );
};
