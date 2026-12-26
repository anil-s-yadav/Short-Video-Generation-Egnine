import React from "react";
import {
  AbsoluteFill,
  Easing,
  Img,
  interpolate,
  staticFile,
  useCurrentFrame,
} from "remotion";
import {
  DioramaStage,
  KineticHeadline,
  LiquidBeakerMeter,
  MechanicalFlipCounter,
  PropLayer,
} from "../../components/diorama";

/**
 * 03_scene (18.63s - 22.57s, 118f @ 30fps)
 * "आम कुकिंग में कुकर के अंदर पानी करीब 120 डिग्री पर उबलता है।"
 * World 3 (micro): Dark museum stage + glass cutaway cooker with boiling cyan/amber liquid +
 * brass MechanicalFlipCounter ticking cleanly up to `120°C`.
 */
export const Scene03: React.FC = () => {
  const frame = useCurrentFrame();

  const zoom = interpolate(frame, [0, 14, 118], [1.22, 1.02, 1.12], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });
  const panX = interpolate(frame, [0, 14, 118], [-65, 0, 18], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  // Subtle cyan bounce light under glass cooker
  const glowPulse = 0.28 + 0.08 * Math.sin(frame * 0.26);

  return (
    <DioramaStage
      world="micro"
      cameraBreath={false}
      zoomRange={[1.0, 1.0]}
      showSunbeams={false}
      showDustMotes
      vignetteIntensity={0.42}
      seed="cooker-s03"
    >
      <AbsoluteFill
        style={{
          transform: `translate(${panX.toFixed(2)}px, 0px) scale(${zoom.toFixed(4)})`,
          transformOrigin: "535px 1080px",
        }}
      >
        {/* High-horizon dark micro stone-stage plate (horizon at y=1125px / 58.6%) */}
        <Img
          src={staticFile("cooker-safety-plug/bg_dark_micro_stage_high.png")}
          style={{
            position: "absolute",
            left: -82,
            top: -158,
            width: 1244,
            height: 2212,
            objectFit: "cover",
            userSelect: "none",
          }}
        />

        {/* Soft cyan boil bounce on lifted slate tabletop */}
        <div
          style={{
            position: "absolute",
            left: 165,
            top: 1315,
            width: 490,
            height: 82,
            borderRadius: "50%",
            background: "radial-gradient(ellipse at center, rgba(56,189,248,0.58) 0%, transparent 74%)",
            filter: "blur(18px)",
            opacity: glowPulse,
            zIndex: 18,
          }}
        />

        {/* Grounded contact shadow on lifted stone slab (safe zone y <= 1420) */}
        <div
          style={{
            position: "absolute",
            left: 160,
            top: 1328,
            width: 490,
            height: 50,
            borderRadius: "50%",
            background: "rgba(0, 0, 0, 0.78)",
            filter: "blur(14px)",
            zIndex: 19,
          }}
        />

        {/* Layer B hero glass cutaway cooker (safe zone x=145..905, y=874..1346) */}
        <PropLayer
          src="cooker-safety-plug/prop_glass_cooker.png"
          x={525}
          y={1110}
          width={760}
          height={473}
          shadow="deep"
          entrance="rise"
          delayFrames={0}
          zIndex={24}
        />

        {/* Boiling translucent liquid mask rendered cleanly OVER glass belly */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            opacity: 0.72,
            pointerEvents: "none",
            zIndex: 28,
          }}
        >
          <LiquidBeakerMeter
            level={[
              { frame: 0, value: 0.44 },
              { frame: 70, value: 0.56 },
              { frame: 118, value: 0.62 },
            ]}
            colorStops={[
              { level: 0.0, color: "#0EA5E9" },
              { level: 0.55, color: "#22D3EE" },
              { level: 1.0, color: "#F59E0B" },
            ]}
            x={397}
            y={1164}
            width={376}
            height={300}
            borderRadius={44}
            bubbleCount={18}
            waveSpeed={4.8}
            waveAmplitude={10}
            maskOnly
            seed="s03-boil"
            zIndex={28}
          />
        </div>
      </AbsoluteFill>

      {/* Vintage brass split-flap hitting 120°C right on "120 डिग्री" (~local f70) */}
      <MechanicalFlipCounter
        values={["100°C", "105°C", "110°C", "115°C", "118°C", "120°C"]}
        tickEveryFrames={9}
        startFrame={22}
        label="NORMAL BOIL POINT"
        accentColor="#C99A45"
        size="md"
        x={510}
        y={590}
        zIndex={42}
      />

      <KineticHeadline
        topText="NORMAL COOKING"
        bottomText="120°C BOIL"
        accent="cyan"
        startFrame={-8}
        topPx={110}
        leftPx={64}
      />
    </DioramaStage>
  );
};
