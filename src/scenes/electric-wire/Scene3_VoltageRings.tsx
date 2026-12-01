import React from "react";
import {
  AbsoluteFill,
  OffthreadVideo,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { montserratFont } from "../../components/paper/fonts";
import {
  FocalSpotlight,
  ImpactFlash,
  PunchZoom,
  SceneStage,
  WidgetSfx,
  WordPunch,
} from "../../engine";

/**
 * Scene 3 — Expanding Voltage Ripples (598..1069 frames / 7.87s)
 * "लेकिन तार ज़मीन छूते ही करंट पानी की लहरों की तरह गोल छल्लों में फैलता है। पास 11,000 वोल्ट, आगे 6,000 और फिर 2,000।"
 * Clean full-bleed ripples.mp4 with 11,000 V (bottom tip) -> 6,000 V (middle) -> 2,000 V (top)
 * placed straight over the glowing cyan rings inside the mobile safe zone.
 */
export const Scene3_VoltageRings: React.FC = () => {
  const frame = useCurrentFrame();

  const titleFade = frame > 245 ? Math.max(0, 1 - (frame - 245) / 14) : 1;

  // Synced to measured audio pauses inside Scene 3 (start = frame 598 / 9.97s):
  // 272 -> 14.50s ("Paas 11,000 volt")
  // 346 -> 15.73s ("aage 6,000")
  // 404 -> 16.70s ("aur phir 2,000")
  return (
    <SceneStage
      mode="room"
      driftMode="push-in"
      driftScaleEnd={1.04}
      shakeAtFrame={[272, 346, 404]}
      shakeMagnitude={3.5}
      transitionIn={{ type: "dissolve", frames: 6 }}
      transitionOut={{ type: "dissolve", frames: 6 }}
    >
      <WidgetSfx sfx="electricZap" from={272} durationInFrames={20} volume={0.21} />
      <WidgetSfx sfx="uiPop" from={346} durationInFrames={16} volume={0.18} />
      <WidgetSfx sfx="uiPop" from={404} durationInFrames={16} volume={0.18} />

      <ImpactFlash atFrame={272} durationFrames={10} color="#FF3B30" peakOpacity={0.35} />

      {frame <= 262 && (
        <div
          style={{
            position: "absolute",
            top: "19.5%",
            left: 60,
            right: 136,
            display: "flex",
            justifyContent: "center",
            opacity: titleFade,
            zIndex: 55,
            pointerEvents: "none",
          }}
        >
          <span
            style={{
              fontFamily: montserratFont,
              fontWeight: 900,
              fontSize: 64,
              color: "#38BDF8",
              WebkitTextStroke: "10px #050608",
              paintOrder: "stroke fill",
              textShadow: "0 8px 22px rgba(0,0,0,0.9)",
            }}
          >
            VOLTAGE RINGS
          </span>
        </div>
      )}

      {/* Full-bleed Cyan Electric Ripples Clip */}
      <AbsoluteFill>
        <PunchZoom
          keyframes={[
            { frame: 0, scale: 1.0 },
            { frame: 265, scale: 1.08 },
            { frame: 345, scale: 1.14 },
            { frame: 472, scale: 1.22 },
          ]}
        >
          <OffthreadVideo
            src={staticFile("electric-wire/clips/ripples.mp4")}
            muted
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
            }}
          />
        </PunchZoom>
        <FocalSpotlight innerRadiusPct={38} edgeOpacity={0.72} />
      </AbsoluteFill>

      {/* Labels anchored straight onto the actual glowing cyan ripples (bottom -> middle -> top) */}
      <WordPunch
        text="11,000 V"
        color="#FF3B30"
        fontSize={86}
        enterFrame={272}
        exitFrame={342}
        top="67%"
        style={{ left: 60, right: 136 }}
      />
      <WordPunch
        text="6,000 V"
        color="#FFAE00"
        fontSize={84}
        enterFrame={346}
        exitFrame={400}
        top="53%"
        style={{ left: 60, right: 136 }}
      />
      <WordPunch
        text="2,000 V"
        color="#38BDF8"
        fontSize={84}
        enterFrame={404}
        top="38%"
        style={{ left: 60, right: 136 }}
      />
    </SceneStage>
  );
};
