import React from "react";
import {
  AbsoluteFill,
  Easing,
  Img,
  interpolate,
  random,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import {
  DioramaStage,
  FlowArrowTrack,
  KineticHeadline,
  PropLayer,
} from "../../components/diorama";

/**
 * 01_scene (10.04s - 13.25s, 97f @ 30fps)
 * "सबको लगता है कि भाप ज्यादा हुई तो सीटी अपने आप उठ जाएगी।"
 * World 2 (mustard): Kinetic push-in on gleaming steel whistle hopping upward on rising steam jets.
 */
export const Scene01: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Snappy entry whip-zoom + energetic tracking pan chasing whistle hop
  const zoom = interpolate(frame, [0, 12, 48, 66, 97], [1.28, 1.04, 1.08, 1.24, 1.18], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });
  const panX = interpolate(frame, [0, 14, 97], [70, 0, -18], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  // Whistle hops upward when "उठ जाएगी" hits (~local f58 -> 12.0s global)
  const liftSpring = spring({
    frame: Math.max(0, frame - 52),
    fps,
    config: { damping: 9, stiffness: 220, mass: 0.55 },
  });
  const idleShake = Math.sin(frame * 2.8) * 1.8;
  const whistleLiftY = frame >= 52 ? -interpolate(liftSpring, [0, 1], [0, 108]) : Math.sin(frame * 0.4) * 5;
  const whistleTilt = frame >= 52 ? interpolate(liftSpring, [0, 0.5, 1], [0, -7, -2]) : Math.sin(frame * 2.2) * 0.8;

  // Cause & effect: contact shadow expands & softens as whistle leaves wooden table
  const liftAmt = Math.max(0, -whistleLiftY);
  const shadowScale = interpolate(liftAmt, [0, 108], [1.0, 1.48], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const shadowAlpha = interpolate(liftAmt, [0, 108], [0.64, 0.24], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <DioramaStage
      world="mustard"
      cameraBreath={false}
      zoomRange={[1.0, 1.0]}
      showSunbeams
      showDustMotes
      showPaperFold={false}
      vignetteIntensity={0.26}
      seed="cooker-s01"
    >
      <AbsoluteFill
        style={{
          transform: `translate(${panX.toFixed(2)}px, 0px) scale(${zoom.toFixed(4)})`,
          transformOrigin: "540px 1240px",
        }}
      >
        <Img
          src={staticFile("cooker-safety-plug/bg_mustard_table_high.png")}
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

        {/* Rising upward pressure flow arrows lifting the whistle (safe zone y <= 1420) */}
        <FlowArrowTrack
          d="M 390 1375 C 385 1255, 425 1140, 448 970"
          color="#38BDF8"
          glowColor="#BAE6FD"
          strokeWidth={9}
          particleCount={5}
          speed={1.35}
          idSeed="s01-left"
          zIndex={21}
        />
        <FlowArrowTrack
          d="M 515 1385 C 515 1240, 515 1120, 515 940"
          color="#FACC15"
          glowColor="#FEF08A"
          strokeWidth={11}
          particleCount={6}
          speed={1.5}
          idSeed="s01-mid"
          zIndex={21}
        />
        <FlowArrowTrack
          d="M 640 1375 C 645 1255, 605 1140, 582 970"
          color="#38BDF8"
          glowColor="#BAE6FD"
          strokeWidth={9}
          particleCount={5}
          speed={1.35}
          idSeed="s01-right"
          zIndex={21}
        />

        {/* Soft expanding contact shadow on lifted tabletop (y=1315) */}
        <div
          style={{
            position: "absolute",
            left: 515 - 180,
            top: 1308,
            width: 360,
            height: 52,
            borderRadius: "50%",
            background: "rgba(25, 12, 3, 0.85)",
            filter: "blur(14px)",
            opacity: shadowAlpha,
            transform: `scale(${shadowScale.toFixed(4)})`,
            zIndex: 20,
          }}
        />

        {/* Translucent white steam burst escaping underneath when whistle pops */}
        {frame >= 50 && (
          <AbsoluteFill style={{ pointerEvents: "none", zIndex: 23 }}>
            {Array.from({ length: 10 }).map((_, i) => {
              const p = Math.min(1, ((frame - 50 + i * 2) % 28) / 28);
              const dir = i % 2 === 0 ? -1 : 1;
              const sx = 515 + dir * (40 + p * (190 + random(`s1x-${i}`) * 90));
              const sy = 1230 - p * (60 + random(`s1y-${i}`) * 110);
              const sz = 50 + p * 90;
              return (
                <div
                  key={i}
                  style={{
                    position: "absolute",
                    left: sx - sz * 0.5,
                    top: sy - sz * 0.5,
                    width: sz,
                    height: sz,
                    borderRadius: "50%",
                    background: "radial-gradient(circle, rgba(255,255,255,0.88) 0%, transparent 72%)",
                    opacity: Math.sin(p * Math.PI) * 0.56,
                    filter: "blur(10px)",
                  }}
                />
              );
            })}
          </AbsoluteFill>
        )}

        {/* Gleaming steel whistle cutout (safe zone y=751..1339 <= 1420) */}
        <PropLayer
          src="cooker-safety-plug/prop_whistle.png"
          x={515 + idleShake}
          y={1045 + whistleLiftY}
          width={400}
          height={588}
          rotate={whistleTilt}
          pivot="50% 92%"
          shadow="deep"
          entrance="rise"
          delayFrames={0}
          zIndex={26}
        />

        {/* Subtle comic-clean question mark float before reveal */}
        <div
          style={{
            position: "absolute",
            left: 710,
            top: 660,
            fontSize: 132,
            fontWeight: 900,
            color: "#FEF08A",
            textShadow: "0 10px 26px rgba(0,0,0,0.65)",
            transform: `translateY(${Math.sin(frame * 0.18) * 14}px) rotate(12deg)`,
            opacity: interpolate(frame, [10, 18, 70, 88], [0, 0.95, 0.95, 0.4], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            }),
            zIndex: 30,
          }}
        >
          ?
        </div>
      </AbsoluteFill>

      <KineticHeadline
        topText="COMMON MYTH"
        bottomText="WHISTLE LIFTS"
        accent="orange"
        startFrame={-8}
        topPx={110}
        leftPx={64}
      />
    </DioramaStage>
  );
};
