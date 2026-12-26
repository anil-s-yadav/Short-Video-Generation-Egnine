import React from "react";
import {
  AbsoluteFill,
  Easing,
  Img,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import {
  DioramaStage,
  KineticHeadline,
  OpenLoopPill,
  PropLayer,
} from "../../components/diorama";
import { montserratFont } from "../../components/paper/fonts";

/** Beat 1 (f0..97): Real underside of Indian cooker handle revealing the brass safety plug */
const UndersideBeat: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const zoom = interpolate(frame, [0, 14, 97], [1.34, 1.15, 1.48], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });
  const ringSp = spring({
    frame: Math.max(0, frame - 24),
    fps,
    config: { damping: 12, stiffness: 220, mass: 0.55 },
  });

  return (
    <DioramaStage world="reality" cameraBreath={false} zoomRange={[1.0, 1.0]} showSunbeams={false} showDustMotes vignetteIntensity={0.28} seed="s05-b1">
      <AbsoluteFill
        style={{
          transform: `scale(${zoom.toFixed(4)})`,
          transformOrigin: "540px 1280px",
        }}
      >
        <Img
          src={staticFile("cooker-safety-plug/bg_handle_underside.png")}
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
        {frame >= 24 && (
          <div
            style={{
              position: "absolute",
              left: 540 - 155,
              top: 1255 - 155,
              width: 310,
              height: 310,
              transform: `scale(${(interpolate(ringSp, [0, 1], [1.55, 1.0]) * (1 + Math.sin(frame * 0.28) * 0.05)).toFixed(4)})`,
              pointerEvents: "none",
              zIndex: 30,
            }}
          >
            <svg width={310} height={310} viewBox="0 0 310 310">
              <circle cx="155" cy="155" r="126" fill="rgba(56,189,248,0.12)" stroke="#38BDF8" strokeWidth="9" />
              <circle cx="155" cy="155" r="144" fill="none" stroke="#BAE6FD" strokeWidth="4" strokeDasharray="16 12" transform={`rotate(${(frame * 2.2).toFixed(1)} 155 155)`} />
            </svg>
          </div>
        )}
      </AbsoluteFill>
      <OpenLoopPill questionText="WHY DOESN'T IT EXPLODE?" answerText="SAFETY PLUG!" revealAtFrame={26} topPx={268} />
      <KineticHeadline topText="SECRET HERO" bottomText="SAFETY PLUG" accent="cyan" startFrame={-8} topPx={110} leftPx={64} />
    </DioramaStage>
  );
};

/** Beat 2 (f97..201): Cutaway brass + low-melting alloy core cross-section on dark micro stage */
const CutawayBeat: React.FC = () => {
  const frame = useCurrentFrame();

  const zoom = interpolate(frame, [0, 12, 104], [1.26, 1.02, 1.18], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });
  const alloyGlow = 0.25 + 0.16 * Math.sin(frame * 0.28);

  return (
    <DioramaStage world="micro" cameraBreath={false} zoomRange={[1.0, 1.0]} showSunbeams={false} showDustMotes vignetteIntensity={0.44} seed="s05-b2">
      <AbsoluteFill
        style={{
          transform: `scale(${zoom.toFixed(4)})`,
          transformOrigin: "515px 965px",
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
        {/* Radiant cool alloy core glow inside cutaway center */}
        <div
          style={{
            position: "absolute",
            left: 515 - 140,
            top: 965 - 200,
            width: 280,
            height: 400,
            borderRadius: "50%",
            background: "radial-gradient(ellipse, rgba(125,211,252,0.58) 0%, transparent 72%)",
            opacity: alloyGlow,
            filter: "blur(24px)",
            zIndex: 20,
          }}
        />
        {/* Grounded contact shadow on lifted stone stage */}
        <div
          style={{
            position: "absolute",
            left: 515 - 255,
            top: 1254,
            width: 510,
            height: 58,
            borderRadius: "50%",
            background: "rgba(0,0,0,0.78)",
            filter: "blur(16px)",
            zIndex: 19,
          }}
        />
        <PropLayer
          src="cooker-safety-plug/prop_plug_cutaway.png"
          x={515}
          y={975}
          width={560}
          height={594}
          shadow="deep"
          entrance="springPop"
          delayFrames={0}
          zIndex={26}
        />
      </AbsoluteFill>
      <div
        style={{
          position: "absolute",
          top: 1318,
          left: 0,
          right: 60,
          display: "flex",
          justifyContent: "center",
          pointerEvents: "none",
          zIndex: 42,
        }}
      >
        <div
          style={{
            padding: "12px 28px",
            borderRadius: 999,
            backgroundColor: "rgba(8, 22, 34, 0.88)",
            border: "2.5px solid #38BDF8",
            color: "#E0F2FE",
            fontFamily: `${montserratFont}, sans-serif`,
            fontWeight: 900,
            fontSize: 26,
            letterSpacing: "0.1em",
            textTransform: "uppercase",
          }}
        >
          LOW-MELTING ALLOY CORE
        </div>
      </div>
      <KineticHeadline topText="INSIDE THE PLUG" bottomText="MELTABLE ALLOY" accent="cyan" startFrame={-8} topPx={110} leftPx={64} />
    </DioramaStage>
  );
};

/**
 * 05_scene (29.46s - 36.16s, 201f @ 30fps)
 * "यहीं काम आता है हैंडल के नीचे लगा मेटैलिक सेफ्टी प्लग। इसके अंदर एक खास लो मेल्टिंग मेटल एलॉय होता है।"
 */
export const Scene05: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#06070A" }}>
    <Sequence from={0} durationInFrames={97}>
      <UndersideBeat />
    </Sequence>
    <Sequence from={97} durationInFrames={104}>
      <CutawayBeat />
    </Sequence>
  </AbsoluteFill>
);
