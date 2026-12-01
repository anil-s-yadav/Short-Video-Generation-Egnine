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
import { montserratFont } from "../../components/paper/fonts";
import {
  FocalSpotlight,
  ImpactFlash,
  PunchZoom,
  SceneStage,
  WidgetSfx,
} from "../../engine";

/**
 * Scene 1 — Opening Hook: 2 Fast Grounded Cuts (0..275 frames / 0:00.0–0:04.58)
 * - Cut 1 (0..137, 0:00.0–0:02.3): "Sadak par gire bijli ke taar ko chhue bina bhi"
 *   Sparks clip starting punch-in zoomed (1.18 -> 1.05 slow dramatic pull-out) + ONLY red `DON'T RUN ❌` at top 22%.
 * - Cut 2 (138..275, 0:02.3–0:04.58): "usse door bhaagna aapki jaan le sakta hai!"
 *   Hard-cut to `hook-danger-run.mp4` + crisp `FATAL TRAP ⚡` HUD badge synced to "jaan le sakta hai" + 1-frame camera shake.
 */
export const Scene1_Hook: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const isCut2 = frame >= 138;
  const fatalPunch = frame >= 198;

  // DON'T RUN ❌ pops cleanly at 0:00.2 (frame 12)
  const dontRunPop = spring({
    frame: Math.max(0, frame - 12),
    fps,
    config: { damping: 13, stiffness: 260, mass: 0.65 },
  });

  // FATAL TRAP ⚡ pops on "jaan le sakta hai" (frame 198)
  const fatalPop = spring({
    frame: Math.max(0, frame - 198),
    fps,
    config: { damping: 12, stiffness: 280, mass: 0.65 },
  });

  return (
    <SceneStage
      mode="room"
      driftMode="push-in"
      driftScaleEnd={1.0}
      shakeAtFrame={[
        { frame: 138, intensity: 3, durationFrames: 4 },
        { frame: 200, intensity: 4.5, durationFrames: 4 },
      ]}
      transitionIn={{ type: "none" }}
      transitionOut={{ type: "none" }}
    >
      <WidgetSfx sfx="electricZap" from={2} durationInFrames={22} volume={0.22} />
      <WidgetSfx sfx="softWhoosh" from={136} durationInFrames={12} volume={0.18} />
      <WidgetSfx sfx="stampThud" from={198} durationInFrames={18} volume={0.23} />

      <ImpactFlash atFrame={2} durationFrames={10} color="#22D3EE" peakOpacity={0.48} />
      <ImpactFlash atFrame={198} durationFrames={10} color="#FF3B30" peakOpacity={0.38} />

      {/* CUT 1 (0..137): Sparking power wire starting zoomed 1.18 -> slow pull-out 1.05 */}
      {!isCut2 && (
        <AbsoluteFill>
          <PunchZoom
            transformOrigin="58% 72%"
            keyframes={[
              { frame: 0, scale: 1.18, y: -10 },
              { frame: 137, scale: 1.05, y: 0 },
            ]}
          >
            <OffthreadVideo
              src={staticFile("electric-wire/clips/sparks.mp4")}
              muted
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
              }}
            />
          </PunchZoom>
          <FocalSpotlight innerRadiusPct={34} edgeOpacity={0.72} />
        </AbsoluteFill>
      )}

      {/* CUT 2 (138..275): Hard-cut to Flow clip fleeing from electrical sparks */}
      {isCut2 && (
        <AbsoluteFill>
          <PunchZoom
            keyframes={[
              { frame: 138, scale: 1.02 },
              { frame: 275, scale: 1.08 },
            ]}
          >
            <OffthreadVideo
              src={staticFile("electric-wire/clips/hook-danger-run.mp4")}
              muted
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
              }}
            />
          </PunchZoom>
          <FocalSpotlight innerRadiusPct={38} edgeOpacity={0.68} />
        </AbsoluteFill>
      )}

      {/* Upper-center safe zone HUD Badge (~22% from top, >=12% right clearance) */}
      {frame >= 12 && !fatalPunch && (
        <div
          style={{
            position: "absolute",
            top: "22%",
            left: 60,
            right: 136,
            display: "flex",
            justifyContent: "center",
            zIndex: 60,
            pointerEvents: "none",
            transform: `scale(${interpolate(dontRunPop, [0, 1], [0.78, 1])})`,
            opacity: interpolate(frame, [12, 16], [0, 1], { extrapolateRight: "clamp" }),
          }}
        >
          <div
            style={{
              backgroundColor: "rgba(220, 38, 38, 0.94)",
              border: "3px solid rgba(254, 202, 202, 0.92)",
              borderRadius: 16,
              padding: "12px 30px",
              boxShadow: "0 12px 34px rgba(220, 38, 38, 0.65)",
            }}
          >
            <span
              style={{
                fontFamily: montserratFont,
                fontWeight: 900,
                fontSize: 54,
                letterSpacing: "1px",
                color: "#FFFFFF",
                textShadow: "0 3px 10px rgba(0,0,0,0.65)",
              }}
            >
              {"DON'T RUN \u274C"}
            </span>
          </div>
        </div>
      )}

      {fatalPunch && (
        <div
          style={{
            position: "absolute",
            top: "22%",
            left: 60,
            right: 136,
            display: "flex",
            justifyContent: "center",
            zIndex: 60,
            pointerEvents: "none",
            transform: `scale(${interpolate(fatalPop, [0, 1], [0.76, 1])})`,
          }}
        >
          <div
            style={{
              backgroundColor: "rgba(185, 28, 28, 0.95)",
              border: "3px solid #FFAE00",
              borderRadius: 16,
              padding: "12px 30px",
              boxShadow: "0 12px 36px rgba(255, 59, 48, 0.72)",
            }}
          >
            <span
              style={{
                fontFamily: montserratFont,
                fontWeight: 900,
                fontSize: 54,
                letterSpacing: "1px",
                color: "#FFFFFF",
                textShadow: "0 3px 10px rgba(0,0,0,0.7)",
              }}
            >
              {"FATAL TRAP \u26A1"}
            </span>
          </div>
        </div>
      )}
    </SceneStage>
  );
};
