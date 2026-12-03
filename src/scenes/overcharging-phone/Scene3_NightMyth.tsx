import React from "react";
import { AbsoluteFill, OffthreadVideo, staticFile } from "remotion";
import {
  FocalSpotlight,
  ImpactFlash,
  PunchZoom,
  SceneStage,
  WidgetSfx,
} from "../../engine";
import { HindiHudBadge } from "./HindiHud";

/**
 * Beat 3 — Puzzled Paradox (Frames 291..451 / 0:09.70–0:15.07 @ 30fps)
 * "पर रुकिए— जब ओवरचार्जिंग होती ही नहीं, तो रात भर प्लग रखने से बैटरी हेल्थ क्यों गिरती है?"
 */
export const Scene3_NightMyth: React.FC = () => {
  return (
    <SceneStage
      mode="room"
      driftMode="push-in"
      driftScaleEnd={1.0}
      shakeAtFrame={[{ frame: 0, intensity: 4.5, durationFrames: 3 }]}
      transitionIn={{ type: "none" }}
      transitionOut={{ type: "none" }}
    >
      <WidgetSfx sfx="stampThud" from={0} durationInFrames={16} volume={0.23} />
      <WidgetSfx sfx="heartbeatLow" from={4} durationInFrames={22} volume={0.17} />
      <WidgetSfx sfx="laserSweep" from={76} durationInFrames={18} volume={0.15} />

      <ImpactFlash atFrame={0} durationFrames={7} color="#FF3B30" peakOpacity={0.4} />

      <AbsoluteFill>
        <PunchZoom
          transformOrigin="46% 48%"
          keyframes={[
            { frame: 0, scale: 1.0 },
            { frame: 160, scale: 1.08 },
          ]}
        >
          <OffthreadVideo
            src={staticFile("overcharging-phone/clips/clip3-confused.mp4")}
            playbackRate={1.12}
            muted
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
            }}
          />
        </PunchZoom>
        <FocalSpotlight innerRadiusPct={40} edgeOpacity={0.62} tintColor="16, 12, 24" />
      </AbsoluteFill>

      <HindiHudBadge
        text="पर रुकिए!"
        enterFrame={0}
        exitFrame={66}
        instantFrame0
        top="20%"
        variant="pill"
        color="#FFFFFF"
        bgColor="rgba(220, 38, 38, 0.96)"
        borderColor="#FFAE00"
        glowColor="rgba(239, 68, 68, 0.78)"
        fontSize={62}
      />

      <HindiHudBadge
        text="हेल्थ क्यों गिरती है?"
        enterFrame={74}
        top="20%"
        variant="punch"
        color="#FACC15"
        glowColor="rgba(250, 204, 21, 0.75)"
        fontSize={66}
      />
    </SceneStage>
  );
};
