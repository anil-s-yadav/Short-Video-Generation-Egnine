import React from "react";
import {
  AbsoluteFill,
  Easing,
  Img,
  Sequence,
  interpolate,
  staticFile,
  useCurrentFrame,
} from "remotion";
import {
  DioramaStage,
  KineticHeadline,
  LiquidBeakerMeter,
  PropLayer,
  TapedChecklist,
} from "../../components/diorama";

/** Beat 1 (f0..253, 61.84s-70.27s): Rule 1 — Sunlit window vent check + checklist intro */
const Rule1Beat: React.FC = () => {
  const frame = useCurrentFrame();
  const zoom = interpolate(frame, [0, 14, 100, 253], [1.24, 1.02, 1.08, 1.18], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });
  const panX = interpolate(frame, [0, 14, 253], [55, 0, -24], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  return (
    <DioramaStage world="reality" cameraBreath={false} zoomRange={[1.0, 1.0]} showSunbeams showDustMotes vignetteIntensity={0.22} seed="s10-r1">
      <AbsoluteFill style={{ transform: `translate(${panX.toFixed(2)}px, 0px) scale(${zoom.toFixed(4)})`, transformOrigin: "540px 1040px" }}>
        <Img
          src={staticFile("cooker-safety-plug/bg_sunlit_window.png")}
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
        {/* Golden light beam glowing through open vent nozzle */}
        <div
          style={{
            position: "absolute",
            left: 505 - 40,
            top: 660 - 40,
            width: 80,
            height: 80,
            borderRadius: "50%",
            background: "radial-gradient(circle, rgba(255,252,210,0.92) 0%, rgba(250,204,21,0.35) 55%, transparent 78%)",
            filter: "blur(6px)",
            opacity: 0.72 + Math.sin(frame * 0.25) * 0.16,
            zIndex: 28,
          }}
        />
        {/* Hands holding lid up toward morning window (safe zone y <= 1045) */}
        <PropLayer
          src="cooker-safety-plug/prop_lid_light_check.png"
          x={505}
          y={745}
          width={640}
          height={562}
          shadow="soft"
          entrance="rise"
          delayFrames={0}
          zIndex={24}
        />
      </AbsoluteFill>
      <div style={{ position: "absolute", inset: 0, transform: "scale(0.84)", transformOrigin: "505px 1205px", pointerEvents: "none", zIndex: 40 }}>
        <TapedChecklist
          title="3 SAFETY RULES"
          items={[
            { text: "1. Check vent hole in sunlight", badge: "check", revealFrame: 48 },
            { text: "2. Fill max 2/3 (dal/rice 1/2)", badge: "warn", revealFrame: 999 },
            { text: "3. Use genuine ISI IS:2347 plug", badge: "check", revealFrame: 999 },
          ]}
          x={505}
          y={1210}
          width={780}
          rotate={-1}
          entranceFrame={-4}
          zIndex={40}
        />
      </div>
      <KineticHeadline topText="RULE 1 OF 3" bottomText="CHECK THE VENT" accent="green" startFrame={-8} topPx={110} leftPx={64} />
    </DioramaStage>
  );
};

/** Beat 2 (f253..399, 70.27s-75.13s): Rule 2 — Glass cooker max fill 2/3 & 1/2 dal/rice */
const Rule2Beat: React.FC = () => {
  const frame = useCurrentFrame();
  const zoom = interpolate(frame, [0, 12, 146], [1.22, 1.02, 1.12], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });

  return (
    <DioramaStage world="proof" cameraBreath={false} zoomRange={[1.0, 1.0]} showSunbeams showDustMotes showPaperFold={false} vignetteIntensity={0.24} seed="s10-r2">
      <AbsoluteFill style={{ transform: `scale(${zoom.toFixed(4)})`, transformOrigin: "505px 1110px" }}>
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
        <div
          style={{
            position: "absolute",
            left: 160,
            top: 1344,
            width: 480,
            height: 50,
            borderRadius: "50%",
            background: "rgba(25,14,4,0.62)",
            filter: "blur(14px)",
            zIndex: 19,
          }}
        />
        <PropLayer
          src="cooker-safety-plug/prop_glass_cooker.png"
          x={510}
          y={1140}
          width={730}
          height={454}
          shadow="deep"
          entrance="springPop"
          delayFrames={0}
          zIndex={24}
        />
        {/* Animated safe fill level rendered cleanly OVER glass belly interior */}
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
              { frame: 0, value: 0.76 },
              { frame: 48, value: 0.66 },
              { frame: 105, value: 0.50 },
              { frame: 146, value: 0.50 },
            ]}
            colorStops={[
              { level: 0.0, color: "#10B981" },
              { level: 0.66, color: "#22C55E" },
              { level: 0.85, color: "#EF4444" },
            ]}
            x={387}
            y={1192}
            width={360}
            height={288}
            borderRadius={42}
            bubbleCount={10}
            waveSpeed={2.6}
            waveAmplitude={6}
            maskOnly
            seed="s10-fill"
            zIndex={28}
          />
        </div>
        {/* Crisp dashed 2/3 & 1/2 limit marker lines (kept clear of x > 930 right rail) */}
        <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, pointerEvents: "none", zIndex: 32 }}>
          <line x1={195} x2={605} y1={1136} y2={1136} stroke="#FACC15" strokeWidth={5} strokeDasharray="16 10" />
          <text x={622} y={1148} fill="#FEF08A" fontSize={36} fontWeight={900} fontFamily="sans-serif">2/3 MAX</text>
          <line x1={195} x2={605} y1={1194} y2={1194} stroke="#34D399" strokeWidth={5} strokeDasharray="16 10" />
          <text x={622} y={1206} fill="#A7F3D0" fontSize={36} fontWeight={900} fontFamily="sans-serif">1/2 DAL</text>
        </svg>
      </AbsoluteFill>
      <div style={{ position: "absolute", inset: 0, transform: "scale(0.84)", transformOrigin: "505px 595px", pointerEvents: "none", zIndex: 40 }}>
        <TapedChecklist
          title="3 SAFETY RULES"
          items={[
            { text: "1. Check vent hole in sunlight", badge: "check", revealFrame: 0 },
            { text: "2. Fill max 2/3 (dal/rice 1/2)", badge: "check", revealFrame: 22 },
            { text: "3. Use genuine ISI IS:2347 plug", badge: "check", revealFrame: 999 },
          ]}
          x={505}
          y={595}
          width={780}
          rotate={-1}
          entranceFrame={-8}
          zIndex={40}
        />
      </div>
      <KineticHeadline topText="RULE 2 OF 3" bottomText="NEVER OVERFILL" accent="green" startFrame={-8} topPx={110} leftPx={64} />
    </DioramaStage>
  );
};

/** Beat 3 (f399..611, 75.13s-82.20s): Rule 3 — Genuine IS:2347 ISI plug pack + brass hero plug */
const Rule3Beat: React.FC = () => {
  const frame = useCurrentFrame();
  const zoom = interpolate(frame, [0, 14, 118, 212], [1.26, 1.02, 1.10, 1.16], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });
  const panX = interpolate(frame, [0, 14, 212], [-35, 0, 12], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  return (
    <DioramaStage world="proof" cameraBreath={false} zoomRange={[1.0, 1.0]} showSunbeams showDustMotes showPaperFold={false} vignetteIntensity={0.22} seed="s10-r3">
      <AbsoluteFill style={{ transform: `translate(${panX.toFixed(2)}px, 0px) scale(${zoom.toFixed(4)})`, transformOrigin: "505px 1110px" }}>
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
        {/* Emerald safe glow behind genuine ISI pack */}
        <div
          style={{
            position: "absolute",
            left: 505 - 350,
            top: 860,
            width: 700,
            height: 540,
            borderRadius: "50%",
            background: "radial-gradient(circle, rgba(16,185,129,0.34) 0%, transparent 72%)",
            filter: "blur(24px)",
            zIndex: 18,
          }}
        />
        {/* Grounded contact shadows on lifted wood tabletop (y <= 1420) */}
        <div style={{ position: "absolute", left: 165, top: 1336, width: 310, height: 46, borderRadius: "50%", background: "rgba(25,14,4,0.58)", filter: "blur(12px)", zIndex: 20 }} />
        <div style={{ position: "absolute", left: 510, top: 1340, width: 320, height: 48, borderRadius: "50%", background: "rgba(25,14,4,0.62)", filter: "blur(12px)", zIndex: 20 }} />
        <PropLayer
          src="cooker-safety-plug/prop_isi_plug_pack.png"
          x={320}
          y={1115}
          width={295}
          height={496}
          rotate={-5}
          shadow="deep"
          entrance="rise"
          delayFrames={4}
          zIndex={24}
        />
        <PropLayer
          src="cooker-safety-plug/prop_isi_plug.png"
          x={670}
          y={1165}
          width={355}
          height={392}
          rotate={4}
          shadow="deep"
          entrance="springPop"
          delayFrames={20}
          zIndex={26}
        />
      </AbsoluteFill>
      <div style={{ position: "absolute", inset: 0, transform: "scale(0.84)", transformOrigin: "505px 595px", pointerEvents: "none", zIndex: 40 }}>
        <TapedChecklist
          title="3 SAFETY RULES"
          items={[
            { text: "1. Check vent hole in sunlight", badge: "check", revealFrame: 0 },
            { text: "2. Fill max 2/3 (dal/rice 1/2)", badge: "check", revealFrame: 0 },
            { text: "3. Use genuine ISI IS:2347 plug", badge: "check", revealFrame: 34 },
          ]}
          x={505}
          y={595}
          width={780}
          rotate={-1}
          entranceFrame={-8}
          zIndex={40}
        />
      </div>
      <KineticHeadline topText="RULE 3 OF 3" bottomText="ORIGINAL ISI MARK" accent="green" startFrame={-8} topPx={110} leftPx={64} />
    </DioramaStage>
  );
};

/**
 * 10_scene (61.84s - 82.20s, 611f @ 30fps) — ACT 3 HOPEFUL RELIEF
 * 3 crisp visual rule beats covering all three practical Indian kitchen checks.
 */
export const Scene10: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#06070A" }}>
    <Sequence from={0} durationInFrames={253}>
      <Rule1Beat />
    </Sequence>
    <Sequence from={253} durationInFrames={146}>
      <Rule2Beat />
    </Sequence>
    <Sequence from={399} durationInFrames={212}>
      <Rule3Beat />
    </Sequence>
  </AbsoluteFill>
);
