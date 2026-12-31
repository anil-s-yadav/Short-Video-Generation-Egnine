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
  PaperProofCard,
  PropLayer,
} from "../../components/diorama";

/**
 * 08_scene (48.39s - 56.01s, 228f @ 30fps) — ACT 2 SUSPENSE TURN
 * "लेकिन असली खतरा तब होता है, जब प्लग पिघलने पर लोग लोकल दुकान से बीस तीस रुपये वाला नकली प्लग लगवा लेते हैं।"
 * World 2 (mustard) darkened with crimson tension + ₹20 note + fake plug slam + PaperProofCard warning highlight.
 */
export const Scene08: React.FC = () => {
  const frame = useCurrentFrame();

  // Snappy crash-zoom -> horizontal glide tracking proof card -> push into fake plug
  const zoom = interpolate(frame, [0, 12, 110, 175, 228], [1.26, 1.02, 1.04, 1.16, 1.12], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });
  const panX = interpolate(frame, [0, 14, 175, 228], [-25, 0, 8, 12], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });

  // Heavy impact shake when fake plug emphasizes ("नकली प्लग" ~local f185)
  const slamRel = frame - 184;
  const slamShake =
    slamRel >= 0 && slamRel <= 10 ? Math.sin(slamRel * 3.1) * (1 - slamRel / 10) * 12 : 0;

  return (
    <DioramaStage
      world="mustard"
      cameraBreath={false}
      zoomRange={[1.0, 1.0]}
      showSunbeams={false}
      showDustMotes
      showPaperFold={false}
      vignetteIntensity={0.44}
      seed="cooker-s08"
    >
      <AbsoluteFill
        style={{
          transform: `translate(${(panX + slamShake).toFixed(2)}px, 0px) scale(${zoom.toFixed(4)})`,
          transformOrigin: "510px 1040px",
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
            filter: "brightness(0.84) contrast(1.08) saturate(0.95)",
            userSelect: "none",
          }}
        />

        {/* Grounded contact shadows on lifted wooden tabletop (safe zone y <= 1420) */}
        <div
          style={{
            position: "absolute",
            left: 100,
            top: 1300,
            width: 460,
            height: 44,
            borderRadius: "50%",
            background: "rgba(25, 10, 2, 0.65)",
            filter: "blur(12px)",
            zIndex: 20,
          }}
        />
        <div
          style={{
            position: "absolute",
            left: 525,
            top: 1306,
            width: 330,
            height: 52,
            borderRadius: "50%",
            background: "rgba(18, 6, 2, 0.78)",
            filter: "blur(12px)",
            zIndex: 20,
          }}
        />

        <PropLayer
          src="cooker-safety-plug/prop_20_rupee.png"
          x={330}
          y={1215}
          width={475}
          height={207}
          rotate={-5}
          shadow="contact"
          entrance="springPop"
          delayFrames={0}
          zIndex={24}
        />
        <PropLayer
          src="cooker-safety-plug/prop_fake_plug.png"
          x={685}
          y={1155}
          width={385}
          height={367}
          rotate={4}
          pivot="50% 88%"
          shadow="deep"
          entrance="drop"
          delayFrames={3}
          zIndex={26}
        />
      </AbsoluteFill>

      {/* World 4 tactile proof index card warning */}
      <PaperProofCard
        variant="indexCard"
        sourceLabel="LOCAL REPAIR TRAP"
        dateLabel="₹20–₹30 FAKE"
        title="WRONG MELTING POINT"
        bodyLines={[
          "Local plug uses cheap scrap metal.",
          "Fails to melt at safe cooker pressure.",
          "Turns safety valve into a solid seal.",
        ]}
        highlightLines={[
          { lineIndex: 0, startFrame: 52, durationFrames: 18, color: "yellow" },
          { lineIndex: 1, startFrame: 112, durationFrames: 18, color: "pink" },
          { lineIndex: 2, startFrame: 168, durationFrames: 18, color: "pink" },
        ]}
        x={500}
        y={655}
        width={740}
        rotate={-2}
        entranceFrame={0}
        zIndex={38}
      />

      {/* Crimson danger flash on Act 2 entry */}
      {frame <= 14 && (
        <AbsoluteFill
          style={{
            backgroundColor: "#DC2626",
            opacity: interpolate(frame, [0, 3, 14], [0.22, 0.14, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
            pointerEvents: "none",
            zIndex: 56,
          }}
        />
      )}

      <KineticHeadline
        topText="REAL DANGER"
        bottomText="FAKE ₹20 PLUG"
        accent="red"
        startFrame={-8}
        topPx={110}
        leftPx={64}
      />
    </DioramaStage>
  );
};
