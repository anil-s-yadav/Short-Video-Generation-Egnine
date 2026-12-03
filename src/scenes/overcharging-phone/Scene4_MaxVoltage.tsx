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
 * Beat 4 — Peak Voltage Tension (Frames 452..624 / 0:15.07–0:20.83 @ 30fps)
 * "दरअसल फुल चार्ज पर बैटरी के लिथियम सेल घंटों तक मैक्सिमम वोल्टेज के दबाव में खिंचे रहते हैं—"
 * Locked framing/scale shared seamlessly with Beat 5 and Beat 6.
 */
export const Scene4_MaxVoltage: React.FC = () => {
  return (
    <SceneStage
      mode="room"
      driftMode="push-in"
      driftScaleEnd={1.0}
      transitionIn={{ type: "none" }}
      transitionOut={{ type: "none" }}
    >
      <WidgetSfx sfx="voltHum" from={16} durationInFrames={42} volume={0.15} />
      <WidgetSfx sfx="electricZap" from={84} durationInFrames={18} volume={0.18} />
      <WidgetSfx sfx="uiPop" from={124} durationInFrames={14} volume={0.16} />

      <ImpactFlash atFrame={84} durationFrames={7} color="#FACC15" peakOpacity={0.28} />

      <AbsoluteFill>
        <PunchZoom
          transformOrigin="50% 50%"
          keyframes={[
            { frame: 0, scale: 1.0 },
            { frame: 172, scale: 1.03 },
          ]}
        >
          <OffthreadVideo
            src={staticFile("overcharging-phone/clips/clip4-stress.mp4")}
            playbackRate={1.1}
            muted
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
            }}
          />
        </PunchZoom>
        <FocalSpotlight innerRadiusPct={44} edgeOpacity={0.56} tintColor="14, 16, 26" />
      </AbsoluteFill>

      <HindiHudBadge
        text="मैक्सिमम वोल्टेज ⚡"
        enterFrame={84}
        top="19%"
        variant="pill"
        color="#FFFFFF"
        bgColor="rgba(12, 20, 38, 0.94)"
        borderColor="#FACC15"
        glowColor="rgba(250, 204, 21, 0.65)"
        fontSize={52}
        subTag="फुल दबाव"
        subTagEnterFrame={124}
        subTagColor="#FFAE00"
        subTagFontSize={44}
      />
    </SceneStage>
  );
};
