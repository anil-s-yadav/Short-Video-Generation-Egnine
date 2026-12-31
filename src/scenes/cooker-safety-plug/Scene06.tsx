import React from "react";
import {
  AbsoluteFill,
  Easing,
  OffthreadVideo,
  interpolate,
  staticFile,
  useCurrentFrame,
} from "remotion";
import {
  DioramaStage,
  FlowArrowTrack,
  KineticHeadline,
} from "../../components/diorama";

/**
 * 06_scene (36.16s - 43.76s, 228f @ 30fps)
 * "जैसे ही गर्मी या दबाव सुरक्षित सीमा पार करता है, ये एलॉय खुद पिघलकर बाहर निकल जाता है, और सारी भाप सुरक्षित बाहर बह जाती है।"
 * World 3 (micro): Muted Flow AI clip (`clip_02_plug_melt_steam.mp4`, scale >= 1.14 crop to hide tiny Veo watermark, volume=0)
 * + green safe venting flow arrows + soft relief brighten.
 */
export const Scene06: React.FC = () => {
  const frame = useCurrentFrame();

  // Snappy macro push-in settling into smooth relief pull-back (scale >= 1.24 hides Flow sparkle)
  const zoom = interpolate(frame, [0, 14, 118, 228], [1.38, 1.24, 1.32, 1.26], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });
  const panY = interpolate(frame, [0, 120, 228], [45, 10, -25], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });

  // Safe relief emerald glow ramps up as steam vents freely
  const reliefGlow = interpolate(frame, [95, 165], [0, 0.24], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <DioramaStage
      world="micro"
      cameraBreath={false}
      zoomRange={[1.0, 1.0]}
      showSunbeams={false}
      showDustMotes
      vignetteIntensity={0.36}
      seed="cooker-s06"
    >
      <AbsoluteFill
        style={{
          transform: `translate(0px, ${panY.toFixed(2)}px) scale(${zoom.toFixed(4)})`,
          transformOrigin: "45% 36%",
        }}
      >
        {/* Law 1: AI fluid clip strictly muted + volume={0} + >=1.14 crop */}
        <OffthreadVideo
          src={staticFile("cooker-safety-plug/clip_02_plug_melt_steam.mp4")}
          muted
          volume={0}
          toneMapped={false}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            objectPosition: "center center",
          }}
        />
      </AbsoluteFill>

      {/* Safe upward emerald venting arrows */}
      <FlowArrowTrack
        d="M 480 1220 C 445 980, 410 780, 380 560"
        color="#10B981"
        glowColor="#6EE7B7"
        strokeWidth={8}
        particleCount={6}
        speed={1.25}
        startFrame={65}
        idSeed="s06-vent-l"
        zIndex={34}
      />
      <FlowArrowTrack
        d="M 595 1220 C 630 980, 665 780, 695 560"
        color="#10B981"
        glowColor="#6EE7B7"
        strokeWidth={8}
        particleCount={6}
        speed={1.25}
        startFrame={65}
        idSeed="s06-vent-r"
        zIndex={34}
      />

      {reliefGlow > 0.005 && (
        <AbsoluteFill
          style={{
            pointerEvents: "none",
            zIndex: 52,
            background: "radial-gradient(circle at 50% 42%, rgba(52,211,153,0.45) 0%, transparent 66%)",
            opacity: reliefGlow,
            mixBlendMode: "screen",
          }}
        />
      )}

      <KineticHeadline
        topText="FAIL-SAFE"
        bottomText="MELTS TO SAVE"
        accent="green"
        startFrame={-8}
        topPx={110}
        leftPx={64}
      />
    </DioramaStage>
  );
};
