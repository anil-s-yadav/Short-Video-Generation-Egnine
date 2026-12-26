import React from "react";
import {
  AbsoluteFill,
  Easing,
  Img,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import {
  DioramaStage,
  FlowArrowTrack,
  KineticHeadline,
} from "../../components/diorama";

/**
 * 07_scene (43.76s - 48.39s, 139f @ 30fps)
 * "कई नए कुकर में ढक्कन के कट से रबर गैस्केट भी बाहर खिसककर बैकअप देती है।"
 * World 1 (reality): Pixel-locked Layer C state-swap pair (`bg_rim_gasket_normal.png` -> `bg_rim_gasket_bulged.png`)
 * with energetic pop snap + outward emerald airflow arrows.
 */
export const Scene07: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Snappy zoom-in directly onto the rim gasket notch
  const zoom = interpolate(frame, [0, 12, 68, 92, 139], [1.28, 1.14, 1.20, 1.38, 1.32], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });

  // Gasket pops outward smoothly on "बाहर खिसककर" (~local f85 -> 46.6s global)
  const swapProgress = interpolate(frame, [74, 96], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  // Subtle mechanical pop shake right as rubber gasket pushes out
  const popRel = frame - 82;
  const popShake =
    popRel >= 0 && popRel <= 8 ? Math.sin(popRel * 2.9) * (1 - popRel / 8) * 9 : 0;

  // Pulsing cyan/green locator ring around rim notch
  const ringSp = spring({
    frame: Math.max(0, frame - 20),
    fps,
    config: { damping: 14, stiffness: 200, mass: 0.6 },
  });

  return (
    <DioramaStage
      world="reality"
      cameraBreath={false}
      zoomRange={[1.0, 1.0]}
      showSunbeams
      showDustMotes
      vignetteIntensity={0.24}
      seed="cooker-s07"
    >
      <AbsoluteFill
        style={{
          transform: `translate(${popShake.toFixed(2)}px, 0px) scale(${zoom.toFixed(4)})`,
          transformOrigin: "540px 960px",
        }}
      >
        {/* Base BEFORE state (normal seated gasket, cropped cleanly to hide Flow bottom-right sparkle) */}
        <Img
          src={staticFile("cooker-safety-plug/bg_rim_gasket_normal.png")}
          style={{
            position: "absolute",
            left: -82,
            top: -42,
            width: 1244,
            height: 2212,
            objectFit: "cover",
            userSelect: "none",
          }}
        />
        {/* Locked AFTER state (bulged rubber gasket + escaping steam) */}
        <Img
          src={staticFile("cooker-safety-plug/bg_rim_gasket_bulged.png")}
          style={{
            position: "absolute",
            left: -82,
            top: -42,
            width: 1244,
            height: 2212,
            objectFit: "cover",
            opacity: swapProgress,
            userSelect: "none",
          }}
        />

        {/* Locator highlight ring framing the rim safety notch */}
        {frame >= 20 && (
          <svg
            width={220}
            height={220}
            viewBox="0 0 220 220"
            style={{
              position: "absolute",
              left: 585 - 110,
              top: 945 - 110,
              transform: `scale(${interpolate(ringSp, [0, 1], [1.45, 1.0]).toFixed(4)})`,
              opacity: 0.9,
              filter: "drop-shadow(0 0 18px rgba(16,185,129,0.75))",
              pointerEvents: "none",
              zIndex: 30,
            }}
          >
            <circle cx="110" cy="110" r="88" fill="none" stroke={swapProgress > 0.4 ? "#10B981" : "#FACC15"} strokeWidth="7" strokeDasharray="16 12" transform={`rotate(${(frame * 1.8).toFixed(1)} 110 110)`} />
          </svg>
        )}

        {/* Outward safe steam release arrows once gasket pops */}
        <FlowArrowTrack
          d="M 590 950 C 680 905, 760 805, 815 620"
          color="#10B981"
          glowColor="#A7F3D0"
          strokeWidth={10}
          particleCount={5}
          speed={1.35}
          startFrame={78}
          idSeed="s07-gasket"
          zIndex={34}
        />
      </AbsoluteFill>

      <KineticHeadline
        topText="SECOND BACKUP"
        bottomText="GASKET RELEASE"
        accent="green"
        startFrame={-8}
        topPx={110}
        leftPx={64}
      />
    </DioramaStage>
  );
};
