import React from "react";
import {
  Img,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import {
  FocalSpotlight,
  ImpactFlash,
  PunchZoom,
  RubberStamp,
  SceneStage,
  WidgetSfx,
  WordPunch,
} from "../../engine";

const SMOG_RIBBONS = [
  { x: 18, baseY: 74, w: 340, h: 120, phase: 0.4 },
  { x: 56, baseY: 79, w: 420, h: 140, phase: 2.1 },
  { x: 82, baseY: 72, w: 320, h: 110, phase: 4.0 },
];

/**
 * Scene 3 — Temperature Inversion Trap (15.93s - 29.91s | 839 frames @ 60fps)
 * Full-bleed atmospheric camera choreography (ZERO boxed cards, ZERO bullet essays):
 *  - Push-in on city skyline -> cold blue sink -> horizontal silver cooker lid locks smog -> nose-height zoom.
 */
export const Scene3_InversionTrap: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Cold blue atmospheric layer sinking down (150..290)
  const coldSink = spring({
    frame: Math.max(0, frame - 152),
    fps,
    config: { damping: 16, stiffness: 125, mass: 0.9 },
  });

  // Warm orange sky heat cap (300..520)
  const warmCap = interpolate(frame, [300, 460], [0, 0.72], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Silver pressure cooker lid descending cleanly from top onto skyline
  const lidDrop = spring({
    frame: Math.max(0, frame - 305),
    fps,
    config: { damping: 13, stiffness: 150, mass: 1.0 },
  });
  const lidLockSlam = spring({
    frame: Math.max(0, frame - 478),
    fps,
    config: { damping: 10, stiffness: 250, mass: 0.85 },
  });
  const lidTopPx =
    interpolate(lidDrop, [0, 1], [-480, 420]) +
    interpolate(lidLockSlam, [0, 1], [0, 72]);

  // Cooker lid clears smoothly during lower-street zoom so ground haze takes focus
  const lidExitOp = interpolate(frame, [575, 625], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Street breathing-level red danger band (585..838)
  const streetRedGlow = interpolate(frame, [585, 700], [0, 0.75], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <SceneStage
      mode="room"
      backdropSrc="winter-morning-walk/bg-city-inversion.png"
      lightingPreset="dramatic-dim"
      lightingIntensity={0.4}
      driftMode="float"
      driftScaleEnd={1.04}
      shakeAtFrame={[490, 695]}
      shakeMagnitude={4.5}
      transitionIn={{ type: "dissolve", frames: 8 }}
      transitionOut={{ type: "dissolve", frames: 8 }}
    >
      {/* Full-screen Keyframed Camera Push & Pan (real camera edit across city altitude) */}
      <PunchZoom
        keyframes={[
          { frame: 0, scale: 1.0, y: 0 },
          { frame: 140, scale: 1.12, y: -20 },
          { frame: 295, scale: 1.08, y: 80 },
          { frame: 520, scale: 1.14, y: 20 },
          { frame: 690, scale: 1.28, y: -155 },
          { frame: 838, scale: 1.35, y: -175 },
        ]}
      >
        <Img
          src={staticFile("winter-morning-walk/bg-city-inversion.png")}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            objectPosition: "center 55%",
            filter: "brightness(0.84) contrast(1.1)",
          }}
        />

        {/* Upper Warm Heat Cap atmospheric gradient */}
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            height: "45%",
            background:
              "linear-gradient(180deg, rgba(255,140,0,0.82) 0%, rgba(255,90,40,0.34) 65%, rgba(0,0,0,0) 100%)",
            opacity: warmCap,
          }}
        />

        {/* Sinking Heavy Cold Air Zone */}
        <div
          style={{
            position: "absolute",
            bottom: 0,
            left: 0,
            right: 0,
            height: "52%",
            background:
              "linear-gradient(180deg, rgba(56,189,248,0) 0%, rgba(14,116,144,0.45) 45%, rgba(10,16,28,0.85) 100%)",
            opacity: coldSink,
            transform: `translateY(${interpolate(coldSink, [0, 1], [-120, 0])}px)`,
          }}
        />

        {/* Trapped swirling smog near ground level */}
        {SMOG_RIBBONS.map((r, i) => {
          const dx = r.x + Math.sin(frame * 0.035 + r.phase) * 5;
          const dy = r.baseY + Math.cos(frame * 0.045 + r.phase) * 2.5;
          return (
            <div
              key={i}
              style={{
                position: "absolute",
                left: `${dx}%`,
                top: `${dy}%`,
                width: r.w,
                height: r.h,
                borderRadius: "50%",
                transform: "translate(-50%, -50%)",
                background:
                  "radial-gradient(circle, rgba(255,59,48,0.52) 0%, rgba(255,174,0,0.22) 55%, rgba(0,0,0,0) 80%)",
                opacity: Math.max(warmCap * 0.65, streetRedGlow),
                filter: "blur(18px)",
              }}
            />
          );
        })}
      </PunchZoom>

      <FocalSpotlight innerRadiusPct={34} edgeOpacity={0.76} />

      {/* Borderless Shiny Horizontal Pressure Cooker Lid slamming directly over the city */}
      {frame >= 295 && lidExitOp > 0.01 && (
        <div
          style={{
            position: "absolute",
            top: lidTopPx,
            left: "50%",
            transform: "translateX(-50%) rotate(-90deg)",
            width: 340,
            height: 820,
            opacity: lidExitOp,
            pointerEvents: "none",
            filter:
              "drop-shadow(-26px 0 42px rgba(0,0,0,0.85)) drop-shadow(0 0 28px rgba(255,174,0,0.35))",
          }}
        >
          <Img
            src={staticFile("winter-morning-walk/cutout-cooker-lid.png")}
            style={{ width: "100%", height: "100%", objectFit: "contain" }}
          />
        </div>
      )}

      {/* Brief ultra-minimal 1-2 word visual anchors synchronized cleanly to spoken beats */}
      <WordPunch
        text="INVERSION"
        color="#FFAE00"
        fontSize={74}
        enterFrame={48}
        exitFrame={142}
        top="68%"
      />

      <WordPunch
        text="COLD AIR ↓"
        color="#38BDF8"
        fontSize={68}
        enterFrame={165}
        exitFrame={286}
        top="69%"
      />

      {frame < 590 && (
        <RubberStamp
          text="SMOG LOCKED"
          delayFrames={488}
          color="#FF3B30"
          fillColor="rgba(12, 8, 12, 0.9)"
          rotate={-7}
          fontSize={72}
          sfxVolume={0.22}
          style={{
            position: "absolute",
            top: 990,
            left: 0,
            right: 0,
            display: "flex",
            justifyContent: "center",
          }}
        />
      )}

      <WordPunch
        text="6 AM – 8 AM"
        color="#FF3B30"
        fontSize={82}
        enterFrame={590}
        top="68%"
      />

      <ImpactFlash atFrame={488} durationFrames={14} color="#FFAE00" peakOpacity={0.35} />
      <WidgetSfx sfx="softWhoosh" from={152} durationInFrames={35} volume={0.18} />
      <WidgetSfx sfx="doorLock" from={488} durationInFrames={40} volume={0.24} />
    </SceneStage>
  );
};
