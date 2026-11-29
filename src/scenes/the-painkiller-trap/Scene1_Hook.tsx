import React from "react";
import {
  AbsoluteFill,
  Img,
  interpolate,
  staticFile,
  useCurrentFrame,
} from "remotion";
import {
  FocalSpotlight,
  ImpactFlash,
  PunchZoom,
  RubberStamp,
  SceneStage,
  TopTitle,
  WhipCut,
  WidgetSfx,
} from "../../engine";

/**
 * Scene 1 — Hook: Headache Painkiller -> Kidney Suffocating (0.00s - 3.93s | 236f @ 60fps)
 * Exact 1.0x sync:
 *   4..144 : "Sir dard mein khaai ek maamooli painkiller"
 * 146..227 : "aapki kidney ka dam ghot rahi hai!"
 */
export const Scene1_Hook: React.FC = () => {
  const frame = useCurrentFrame();

  const beat1Op = interpolate(frame, [112, 124], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const hookExit = interpolate(frame, [96, 114], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Suffocating pulse contraction on kidney glow
  const chokePulse = 1 - Math.max(0, Math.sin(frame * 0.25)) * 0.045;

  return (
    <SceneStage
      mode="room"
      backdropSrc="the-painkiller-trap/bg-headache-man.png"
      lightingPreset="dramatic-dim"
      lightingIntensity={0.4}
      driftMode="push-in"
      driftScaleEnd={1.06}
      shakeAtFrame={[162]}
      shakeMagnitude={5}
      transitionIn={{ type: "none" }}
      transitionOut={{ type: "dissolve", frames: 8 }}
    >
      {frame <= 118 && (
        <div style={{ opacity: hookExit }}>
          <TopTitle
            punchLine="PAINKILLER TRAP?"
            emotion="danger"
            setupFontSize={46}
            top="6.8%"
            delayFrames={2}
          />
        </div>
      )}

      {/* Shot 1 (0..124): Full-bleed headache sufferer zooming smoothly */}
      {beat1Op > 0.01 && (
        <AbsoluteFill style={{ opacity: beat1Op }}>
          <PunchZoom
            keyframes={[
              { frame: 0, scale: 1.02, y: 0 },
              { frame: 75, scale: 1.14, y: -22 },
              { frame: 124, scale: 1.3, y: -40 },
            ]}
          >
            <Img
              src={staticFile("the-painkiller-trap/bg-headache-man.png")}
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                objectPosition: "center 30%",
              }}
            />
          </PunchZoom>
          <FocalSpotlight innerRadiusPct={30} edgeOpacity={0.76} tintColor="16, 10, 12" />
        </AbsoluteFill>
      )}

      {/* Shot 2 (114..236): WhipCut zoom -> Glowing 3D Kidney under choking crimson pressure + SUFFOCATING */}
      <WhipCut enterFrame={114} direction="zoom" durationFrames={10}>
        <AbsoluteFill>
          <FocalSpotlight innerRadiusPct={22} edgeOpacity={0.9} tintColor="58, 6, 10" />
          <div
            style={{
              position: "absolute",
              inset: 0,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              transform: `translateY(-45px) scale(${chokePulse})`,
            }}
          >
            <Img
              src={staticFile("the-painkiller-trap/cutout-kidney.png")}
              style={{
                width: 620,
                height: 790,
                objectFit: "contain",
                filter: "drop-shadow(0 0 60px rgba(255,59,48,0.68))",
              }}
            />
          </div>

          <RubberStamp
            text="CHOKING!"
            subText="SILENT KIDNEY RISK"
            delayFrames={162}
            color="#FF3B30"
            fillColor="rgba(14, 6, 8, 0.92)"
            rotate={-8}
            fontSize={76}
            sfxVolume={0.24}
            style={{
              position: "absolute",
              top: 1125,
              left: 0,
              right: 0,
              display: "flex",
              justifyContent: "center",
            }}
          />
        </AbsoluteFill>
      </WhipCut>

      <ImpactFlash atFrame={162} durationFrames={14} color="#FF3B30" peakOpacity={0.46} />
      <WidgetSfx sfx="softWhoosh" from={114} durationInFrames={28} volume={0.2} />
    </SceneStage>
  );
};
