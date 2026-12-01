import React from "react";
import {
  Img,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import {
  FocalSpotlight,
  ImpactFlash,
  PunchZoom,
  SceneStage,
  WidgetSfx,
  WordPunch,
} from "../../engine";

/**
 * Scene 4 — The Paradox Question (1070..1395 frames / 5.43s)
 * "पर रुकिए— अगर ज़मीन में करंट है, तो वहीं खड़े रहने पर झटका क्यों नहीं लगता? और भागते ही क्यों लगता है?"
 * Flat cyan/red ring sits right around the hero's sneakers on the wet road (`bottom: 485`).
 */
export const Scene4_CuriosityParadox: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const shiftShock = frame >= 260; // "aur bhaagte hi kyun lagta hai?"
  const enter = spring({
    frame,
    fps,
    config: { damping: 14, stiffness: 205, mass: 0.78 },
  });

  const ringColor = shiftShock ? "#FF3B30" : "#22D3EE";
  const ringPulse = 1 + Math.sin(frame * 0.16) * 0.04;

  return (
    <SceneStage
      mode="room"
      backdropSrc="electric-wire/cutouts/bg-rainy-road.png"
      lightingPreset={shiftShock ? "alert-red" : "night"}
      lightingIntensity={shiftShock ? 0.45 : 0.35}
      driftMode="push-in"
      driftScaleEnd={1.06}
      shakeAtFrame={263}
      shakeMagnitude={3.5}
      transitionIn={{ type: "dissolve", frames: 6 }}
      transitionOut={{ type: "dissolve", frames: 6 }}
    >
      <WidgetSfx sfx="uiPop" from={138} durationInFrames={16} volume={0.18} />
      <WidgetSfx sfx="electricZap" from={263} durationInFrames={20} volume={0.2} />
      <ImpactFlash atFrame={263} durationFrames={12} color="#FF3B30" peakOpacity={0.38} />

      <FocalSpotlight
        innerRadiusPct={30}
        edgeOpacity={0.8}
        tintColor={shiftShock ? "50, 6, 10" : "6, 14, 28"}
      />

      {/* Equipotential ground halo hugging sneakers flat on road */}
      <div
        style={{
          position: "absolute",
          top: 1295,
          left: "47%",
          width: 450,
          height: 98,
          borderRadius: "50%",
          border: `6px solid ${ringColor}`,
          background: `radial-gradient(ellipse, ${ringColor}44 0%, transparent 72%)`,
          transform: `translateX(-50%) scale(${ringPulse})`,
          boxShadow: `0 0 42px ${ringColor}88`,
          zIndex: 25,
        }}
      />

      {/* Hero Standing Cutout with Feet Together */}
      <PunchZoom
        keyframes={[
          { frame: 0, scale: 0.98 },
          { frame: 258, scale: 1.06 },
          { frame: 326, scale: 1.14 },
        ]}
      >
        <div
          style={{
            position: "absolute",
            bottom: 485,
            left: 0,
            right: 60,
            display: "flex",
            justifyContent: "center",
            transform: `scale(${interpolate(enter, [0, 1], [0.88, 1])})`,
            zIndex: 30,
          }}
        >
          <Img
            src={staticFile("electric-wire/cutouts/man-curious.png")}
            style={{
              width: 760,
              height: 1090,
              objectFit: "contain",
              filter: `drop-shadow(0 0 32px ${ringColor}55) drop-shadow(0 28px 46px rgba(0,0,0,0.88))`,
            }}
          />
        </div>
      </PunchZoom>

      <WordPunch
        text="STILL = SAFE?"
        color="#22D3EE"
        fontSize={66}
        enterFrame={138}
        exitFrame={256}
        top="60%"
        style={{ left: 60, right: 136 }}
      />
      <WordPunch
        text="RUN = SHOCK?"
        color="#FF3B30"
        fontSize={70}
        enterFrame={263}
        top="60%"
        style={{ left: 60, right: 136 }}
      />
    </SceneStage>
  );
};
