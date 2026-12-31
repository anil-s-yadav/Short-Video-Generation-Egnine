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
 * 02_scene (13.25s - 18.63s, 161f @ 30fps)
 * "लेकिन जब दाल या चावल का झाग पतली नली जाम कर देता है, तो अंदर का खेल बदल जाता है।"
 * World 3 (micro): Muted Flow AI clip (`clip_01_dal_foam_clog.mp4`, scale >= 1.12 crop, volume=0)
 * + stalling red flow warning + tightening danger vignette.
 */
export const Scene02: React.FC = () => {
  const frame = useCurrentFrame();

  // Energetic dread zoom right into the clogged steam vent pipe
  const zoom = interpolate(frame, [0, 14, 96, 161], [1.26, 1.12, 1.18, 1.38], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });
  const panY = interpolate(frame, [0, 96, 161], [35, 0, 75], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });

  // Impact jitter right as foam clogs nozzle ("जाम कर देता है" ~local f68..96)
  const clogRel = frame - 78;
  const clogShake =
    clogRel >= 0 && clogRel <= 10
      ? Math.sin(clogRel * 3.1) * (1 - clogRel / 10) * 10
      : 0;

  // Red danger tint pulses smoothly once vent blocks
  const dangerPulse =
    frame >= 72
      ? 0.14 + 0.16 * (0.5 + 0.5 * Math.sin((frame - 72) * 0.25))
      : 0;

  const badgePop = interpolate(frame, [74, 82], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  return (
    <DioramaStage
      world="micro"
      cameraBreath={false}
      zoomRange={[1.0, 1.0]}
      showSunbeams={false}
      showDustMotes
      vignetteIntensity={0.44}
      seed="cooker-s02"
    >
      <AbsoluteFill
        style={{
          transform: `translate(${clogShake.toFixed(2)}px, ${panY.toFixed(2)}px) scale(${zoom.toFixed(4)})`,
          transformOrigin: "540px 560px",
        }}
      >
        {/* Law 1: AI fluid clip strictly muted + volume={0} + scale >= 1.08 crop */}
        <OffthreadVideo
          src={staticFile("cooker-safety-plug/clip_01_dal_foam_clog.mp4")}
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

      {/* Upward trapped steam arrows turning red around clogged vent */}
      <FlowArrowTrack
        d="M 480 1240 C 480 1060, 505 880, 515 700"
        color={frame >= 72 ? "#EF4444" : "#38BDF8"}
        glowColor={frame >= 72 ? "#FCA5A5" : "#BAE6FD"}
        strokeWidth={8}
        particleCount={5}
        speed={frame >= 72 ? 0.35 : 1.15}
        idSeed="s02-pipe-l"
        zIndex={34}
      />
      <FlowArrowTrack
        d="M 600 1240 C 600 1060, 575 880, 565 700"
        color={frame >= 72 ? "#EF4444" : "#38BDF8"}
        glowColor={frame >= 72 ? "#FCA5A5" : "#BAE6FD"}
        strokeWidth={8}
        particleCount={5}
        speed={frame >= 72 ? 0.35 : 1.15}
        idSeed="s02-pipe-r"
        zIndex={34}
      />

      {/* Crisp warning vector badge at top nozzle exit when jammed */}
      {badgePop > 0.02 && (
        <svg
          width={144}
          height={144}
          viewBox="0 0 144 144"
          style={{
            position: "absolute",
            left: 540 - 72,
            top: 430,
            transform: `scale(${(0.75 + badgePop * 0.25 + Math.sin(frame * 0.35) * 0.04).toFixed(4)})`,
            opacity: badgePop,
            filter: "drop-shadow(0 8px 20px rgba(0,0,0,0.85)) drop-shadow(0 0 22px rgba(239,68,68,0.85))",
            pointerEvents: "none",
            zIndex: 42,
          }}
        >
          <circle cx="72" cy="72" r="56" fill="rgba(185, 28, 28, 0.28)" stroke="#FF3B30" strokeWidth="10" />
          <path d="M44 44 L100 100 M100 44 L44 100" stroke="#180505" strokeWidth="22" strokeLinecap="round" />
          <path d="M44 44 L100 100 M100 44 L44 100" stroke="#FF3B30" strokeWidth="13" strokeLinecap="round" />
        </svg>
      )}

      {/* Subtle crimson warning edge pulse */}
      {dangerPulse > 0.005 && (
        <AbsoluteFill
          style={{
            pointerEvents: "none",
            zIndex: 56,
            background: "radial-gradient(circle at 50% 42%, rgba(239,68,68,0) 38%, rgba(220,38,38,0.92) 100%)",
            opacity: dangerPulse,
          }}
        />
      )}

      <KineticHeadline
        topText="HIDDEN CLOG"
        bottomText="DAL FOAM TRAP"
        accent="red"
        startFrame={-8}
        topPx={110}
        leftPx={64}
      />
    </DioramaStage>
  );
};
