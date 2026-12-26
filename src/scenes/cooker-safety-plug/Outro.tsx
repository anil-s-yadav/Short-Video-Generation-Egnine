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
  ShareOutroStage,
} from "../../components/diorama";

/**
 * 99_outro (82.20s - 92.02s, 295f @ 30fps) — LOOPING VISUAL SYMMETRY (Law 7)
 * "अभी किचन में जाकर ये छोटा पुर्जा चेक कीजिए, और ये वीडियो परिवार के ग्रुप में अभी भेजिए, आपका एक शेयर किसी के किचन को बड़े हादसे से बचा सकता है।"
 * Returns directly to Frame-0 bright sunlit kitchen over lit blue flame, then reveals dark-mode FAMILY share mockup.
 */
export const Outro: React.FC = () => {
  const frame = useCurrentFrame();

  const zoom = interpolate(frame, [0, 72, 160, 295], [1.14, 1.02, 1.06, 1.12], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });
  const bgBlur = interpolate(frame, [62, 86], [0, 10], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const bgDim = interpolate(frame, [62, 86], [0, 0.45], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <DioramaStage
      world="reality"
      cameraBreath={false}
      zoomRange={[1.0, 1.0]}
      showSunbeams
      showDustMotes
      vignetteIntensity={0.22}
      seed="cooker-outro"
    >
      {/* Looping symmetry return to Frame-0 sunlit kitchen + cooker over lit burner */}
      <AbsoluteFill
        style={{
          transform: `scale(${zoom.toFixed(4)})`,
          transformOrigin: "455px 1159px",
          filter: bgBlur > 0.2 ? `blur(${bgBlur.toFixed(2)}px)` : undefined,
        }}
      >
        <Img
          src={staticFile("cooker-safety-plug/bg_kitchen_stove.png")}
          style={{
            position: "absolute",
            left: -10,
            top: -80,
            width: 1285,
            height: 2284,
            objectFit: "cover",
            transform: "scaleX(-1)",
            userSelect: "none",
          }}
        />
        <div
          style={{
            position: "absolute",
            left: 364 - 245,
            top: 1416,
            width: 490,
            height: 54,
            borderRadius: "50%",
            background: "rgba(0,0,0,0.68)",
            filter: "blur(12px)",
            zIndex: 19,
          }}
        />
        <PropLayer
          src="cooker-safety-plug/prop_cooker_hero.png"
          x={455}
          y={1159}
          width={760}
          height={584}
          pivot="50% 88%"
          shadow="contact"
          zIndex={22}
        />
      </AbsoluteFill>

      {bgDim > 0.01 && (
        <AbsoluteFill style={{ backgroundColor: "#04060A", opacity: bgDim, pointerEvents: "none", zIndex: 48 }} />
      )}

      {/* High-converting dark-mode FAMILY share mockup shifted inside safe zone (y <= 1390, x centered left of rail) */}
      <div style={{ position: "absolute", inset: 0, transform: "translate(-22px, -98px) scale(0.92)", transformOrigin: "540px 960px", pointerEvents: "none", zIndex: 68 }}>
        <ShareOutroStage
          variant="family_chat"
          thumbnailSrc="cooker-safety-plug/prop_cooker_hero.png"
          groupName="FAMILY"
          messageText="Cooker ka ye chhota brass plug zaroor check kar lena! ₹20 fake plug dangerous hai."
          timestamp="9:14 PM"
          ctaLabel="SEND TO FAMILY GROUP"
          entranceFrame={72}
          zIndex={68}
        />
      </div>

      <KineticHeadline
        topText="CHECK TODAY"
        bottomText="WARN FAMILY"
        accent="orange"
        startFrame={-8}
        topPx={110}
        leftPx={64}
      />
    </DioramaStage>
  );
};
