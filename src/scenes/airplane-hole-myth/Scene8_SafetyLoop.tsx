import React from "react";
import {
  AbsoluteFill,
  OffthreadVideo,
  Sequence,
  interpolate,
  staticFile,
  useCurrentFrame,
} from "remotion";
import {
  FocalSpotlight,
  ImpactFlash,
  PunchZoom,
  SceneStage,
  WidgetSfx,
} from "../../engine";
import { HindiHudBadge } from "./HindiHud";

/**
 * Beat 8 — True Safety System & Seamless "क्योंकि..." -> Frame-0 Replay Loop (Frames 943..1065)
 * "यानी ये कोई डिफेक्ट नहीं, आपका असली सेफ्टी सिस्टम है— [0.15s] क्योंकि [0.10s tail]"
 */
export const Scene8_SafetyLoop: React.FC = () => {
  const frame = useCurrentFrame();

  // Final 0.3s visual snap straight back into Frame 0's pinhole window
  const snapLoop = interpolate(frame, [113, 121], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <SceneStage
      mode="room"
      driftMode="push-in"
      driftScaleEnd={1.0}
      shakeAtFrame={[{ frame: 106, intensity: 2, durationFrames: 2 }]}
      transitionIn={{ type: "none" }}
      transitionOut={{ type: "none" }}
    >
      <WidgetSfx sfx="chime" from={64} durationInFrames={28} volume={0.18} />
      <WidgetSfx sfx="softWhoosh" from={112} durationInFrames={10} volume={0.16} />
      <WidgetSfx sfx="glassPing" from={118} durationInFrames={5} volume={0.18} />

      <ImpactFlash atFrame={118} durationFrames={4} color="#22D3EE" peakOpacity={0.34} />

      {/* Main glowing green aura window pushing into the pinhole */}
      <AbsoluteFill>
        <PunchZoom
          transformOrigin="50% 68%"
          keyframes={[
            { frame: 0, scale: 1.0 },
            { frame: 105, scale: 1.18 },
            { frame: 116, scale: 1.25 },
          ]}
        >
          <OffthreadVideo
            src={staticFile("airplane-hole-myth/clips/clip6-safe-loop.mp4")}
            startFrom={24}
            playbackRate={1.15}
            muted
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
            }}
          />
        </PunchZoom>
        <FocalSpotlight innerRadiusPct={40} edgeOpacity={0.6} tintColor="6, 28, 22" />
      </AbsoluteFill>

      {/* Final 0.3s snap directly onto Frame 0 opening clean pinhole window & finger */}
      {snapLoop > 0.01 && (
        <Sequence from={113} layout="none">
          <AbsoluteFill style={{ opacity: snapLoop, zIndex: 55 }}>
            <PunchZoom
              transformOrigin="50% 62%"
              keyframes={[
                { frame: 0, scale: 1.15, y: -44 },
                { frame: 9, scale: 1.07, y: -36 },
              ]}
            >
              <OffthreadVideo
                src={staticFile("airplane-hole-myth/clips/clip1-hook.mp4")}
                muted
                style={{
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                }}
              />
            </PunchZoom>
            <FocalSpotlight innerRadiusPct={40} edgeOpacity={0.62} tintColor="6, 16, 28" />
          </AbsoluteFill>
        </Sequence>
      )}

      {/* Clear emerald badge before the 0.15s loop micro-beat (zero competing badges!) */}
      <HindiHudBadge
        text="सेफ्टी सिस्टम ✓"
        enterFrame={48}
        exitFrame={95}
        top="21%"
        variant="pill"
        color="#FFFFFF"
        bgColor="rgba(6, 78, 59, 0.95)"
        borderColor="#4ADE80"
        glowColor="rgba(34, 197, 94, 0.78)"
        fontSize={52}
      />

      {/* Crisp "क्योंकि..." text flash synced to final loop connector word (local 105..118) */}
      <HindiHudBadge
        text="क्योंकि..."
        enterFrame={105}
        exitFrame={116}
        instantFrame0
        top="36%"
        variant="punch"
        color="#FACC15"
        glowColor="rgba(250, 204, 21, 0.85)"
        fontSize={86}
      />
    </SceneStage>
  );
};
