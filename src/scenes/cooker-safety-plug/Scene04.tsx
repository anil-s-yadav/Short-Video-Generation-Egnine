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
  OpenLoopPill,
  PropLayer,
} from "../../components/diorama";

/**
 * 04_scene (22.57s - 29.46s, 207f @ 30fps)
 * "पर नली बंद होते ही भाप फंस जाती है, और अंदर दबाव और तापमान तेजी से बढ़ने लगते हैं। फिर हर कुकर फटता क्यों नहीं?"
 * World 3 (micro): Brass pressure gauge + red needle sweeping furiously into red danger zone + trembling peak + OpenLoopPill.
 */
export const Scene04: React.FC = () => {
  const frame = useCurrentFrame();

  // Snappy zoom pushing straight into the red danger ticks
  const zoom = interpolate(frame, [0, 14, 120, 152, 207], [1.24, 1.0, 1.12, 1.32, 1.24], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });

  // Needle sweeps from cool bottom-left (-132 deg) across top (0 deg) into red danger (+118 deg)
  const baseAngle = interpolate(frame, [0, 32, 118, 155, 207], [-128, -96, 86, 124, 118], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });
  const needleTremble =
    frame >= 95
      ? Math.sin(frame * 2.8) * interpolate(frame, [95, 155], [2.2, 6.2], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })
      : Math.sin(frame * 0.9) * 1.1;
  const needleAngle = baseAngle + needleTremble;

  // Cause & effect: gauge body shakes subtly inside critical red zone
  const critAmp = interpolate(frame, [105, 165], [0, 7.5], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const shX = Math.sin(frame * 3.2) * critAmp;
  const shY = Math.cos(frame * 2.7) * critAmp * 0.8;

  // Red danger vignette pulses once needle crosses into red zone (~f105)
  const redPulse =
    frame >= 100
      ? interpolate(frame, [100, 145], [0.06, 0.34], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) *
        (0.65 + 0.35 * Math.sin(frame * 0.36))
      : 0;

  return (
    <DioramaStage
      world="micro"
      cameraBreath={false}
      zoomRange={[1.0, 1.0]}
      showSunbeams={false}
      showDustMotes
      vignetteIntensity={0.44}
      seed="cooker-s04"
    >
      <AbsoluteFill
        style={{
          transform: `translate(${shX.toFixed(2)}px, ${shY.toFixed(2)}px) scale(${zoom.toFixed(4)})`,
          transformOrigin: "515px 955px",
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

        {/* Deep dramatic spotlight halo behind brass dial */}
        <div
          style={{
            position: "absolute",
            left: 515 - 390,
            top: 955 - 390,
            width: 780,
            height: 780,
            borderRadius: "50%",
            background:
              frame >= 105
                ? "radial-gradient(circle, rgba(239,68,68,0.28) 0%, transparent 68%)"
                : "radial-gradient(circle, rgba(56,189,248,0.18) 0%, transparent 68%)",
            filter: "blur(18px)",
            zIndex: 18,
          }}
        />

        {/* Layer B: Brass pressure gauge housing (safe zone x=165..865, y=603..1307 <= 1420) */}
        <PropLayer
          src="cooker-safety-plug/prop_pressure_gauge.png"
          x={515}
          y={955}
          width={700}
          height={704}
          shadow="deep"
          entrance="springPop"
          delayFrames={0}
          zIndex={22}
        />

        {/* Layer B: Red gauge needle pivoted accurately on its brass center pin (50%, 73.5%) */}
        <div
          style={{
            position: "absolute",
            left: 515 - 35,
            top: 955 - 301,
            width: 70,
            height: 410,
            transformOrigin: "50% 73.5%",
            transform: `rotate(${needleAngle.toFixed(2)}deg)`,
            filter: "drop-shadow(6px 10px 10px rgba(0,0,0,0.55))",
            pointerEvents: "none",
            zIndex: 26,
          }}
        >
          <Img
            src={staticFile("cooker-safety-plug/prop_gauge_needle.png")}
            style={{ width: "100%", height: "100%", objectFit: "contain" }}
          />
        </div>
      </AbsoluteFill>

      {redPulse > 0.005 && (
        <AbsoluteFill
          style={{
            pointerEvents: "none",
            zIndex: 56,
            background: "radial-gradient(circle at 50% 48%, rgba(239,68,68,0) 36%, rgba(220,38,38,0.92) 100%)",
            opacity: redPulse,
          }}
        />
      )}

      {/* OpenLoopPill pops on "फिर हर कुकर फटता क्यों नहीं?" (~local f158) */}
      {frame >= 145 && (
        <OpenLoopPill
          questionText="WHY DOESN'T IT EXPLODE?"
          answerText="SAFETY PLUG"
          isRevealed={false}
          topPx={272}
          zIndex={84}
        />
      )}

      <KineticHeadline
        topText="TRAPPED STEAM"
        bottomText="PRESSURE SPIKE"
        accent="red"
        startFrame={-8}
        topPx={110}
        leftPx={64}
      />
    </DioramaStage>
  );
};
