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
  PropLayer,
} from "../../components/diorama";

/**
 * 09_scene (56.01s - 61.84s, 175f @ 30fps)
 * "नकली मेटल सही तापमान पर पिघलता ही नहीं, और सेफ्टी वॉल्व बस एक ठोस ढक्कन बन जाता है।"
 * World 3 (micro): Rough fake plug crossfades/slams into heavy forged iron locked seal with crimson heat pulse.
 */
export const Scene09: React.FC = () => {
  const frame = useCurrentFrame();

  const zoom = interpolate(frame, [0, 14, 108, 128, 175], [1.26, 1.02, 1.12, 1.30, 1.24], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });

  // Heavy iron lock slams down on "ठोस ढक्कन बन जाता है" (~local f110 -> 59.7s global)
  const lockActive = frame >= 106;
  const slamRel = frame - 114;
  const shX =
    slamRel >= 0 && slamRel <= 12 ? Math.sin(slamRel * 3.4) * (1 - slamRel / 12) * 14 : 0;
  const shY =
    slamRel >= 0 && slamRel <= 12 ? Math.cos(slamRel * 2.8) * (1 - slamRel / 12) * 12 : 0;

  // Crimson heat build glow under plug
  const heatGlow = 0.25 + 0.22 * (0.5 + 0.5 * Math.sin(frame * 0.28));
  const impactFlash =
    slamRel >= 0 && slamRel <= 7
      ? interpolate(slamRel, [0, 2, 7], [0.28, 0.16, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })
      : 0;

  return (
    <DioramaStage
      world="micro"
      cameraBreath={false}
      zoomRange={[1.0, 1.0]}
      showSunbeams={false}
      showDustMotes
      vignetteIntensity={0.48}
      seed="cooker-s09"
    >
      <AbsoluteFill
        style={{
          transform: `translate(${shX.toFixed(2)}px, ${shY.toFixed(2)}px) scale(${zoom.toFixed(4)})`,
          transformOrigin: "510px 1030px",
        }}
      >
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

        {/* Trapped crimson heat halo bouncing onto lifted dark slate */}
        <div
          style={{
            position: "absolute",
            left: 510 - 320,
            top: 1020 - 260,
            width: 640,
            height: 560,
            borderRadius: "50%",
            background: "radial-gradient(circle, rgba(239,68,68,0.62) 0%, transparent 72%)",
            filter: "blur(32px)",
            opacity: heatGlow,
            zIndex: 18,
          }}
        />

        {/* Grounded contact shadow on lifted stone stage (safe zone y <= 1420) */}
        <div
          style={{
            position: "absolute",
            left: 510 - 250,
            top: 1296,
            width: 500,
            height: 60,
            borderRadius: "50%",
            background: "rgba(0,0,0,0.85)",
            filter: "blur(16px)",
            zIndex: 19,
          }}
        />

        {/* Fake plug visible first, yields cleanly under heavy forged iron lock */}
        <PropLayer
          src="cooker-safety-plug/prop_fake_plug.png"
          x={510}
          y={1045}
          width={520}
          height={496}
          shadow="deep"
          entrance="springPop"
          delayFrames={0}
          opacity={lockActive ? interpolate(frame, [106, 120], [1, 0.25], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : 1}
          zIndex={22}
        />

        {/* Heavy forged iron padlock sealing the valve solid (safe zone y=726..1324 <= 1420) */}
        {lockActive && (
          <PropLayer
            src="cooker-safety-plug/prop_red_iron_lock.png"
            x={510}
            y={1025}
            width={575}
            height={598}
            shadow="deep"
            entrance="drop"
            delayFrames={106}
            zIndex={28}
          />
        )}
      </AbsoluteFill>

      {impactFlash > 0.005 && (
        <AbsoluteFill style={{ backgroundColor: "#FF3B30", opacity: impactFlash, pointerEvents: "none", zIndex: 57 }} />
      )}

      <KineticHeadline
        topText="NEVER MELTS"
        bottomText="SEALED BOMB"
        accent="red"
        startFrame={-8}
        topPx={110}
        leftPx={64}
      />
    </DioramaStage>
  );
};
