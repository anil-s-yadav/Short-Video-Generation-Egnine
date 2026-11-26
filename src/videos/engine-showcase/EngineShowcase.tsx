import React from "react";
import { Img, Series, staticFile, useCurrentFrame } from "remotion";
import { antonFont, bebasFont } from "../../components/paper/fonts";
import {
  AudioEngine,
  ForegroundSlide,
  LaserScanReveal,
  RubberStamp,
  SceneStage,
  SplitFlapCounter,
  TopTitle,
} from "../../engine";

export const ENGINE_SHOWCASE_FPS = 60;
export const ENGINE_SHOWCASE_FRAMES = 600; // 10.0s @ 60fps

const Beat1RoomDayNight: React.FC = () => {
  const frame = useCurrentFrame();
  const isNight = frame >= 145;

  return (
    <SceneStage
      mode="room"
      backdropSrc="last-gta/frames/gta_6_trailer_3_t3_5s.jpg"
      endBackdropSrc="doom-mask/thumb-bg.jpg"
      crossfadeFrames={[55, 210]}
      lightingPreset={isNight ? "night" : "morning-sunbeam"}
      lightingIntensity={isNight ? 0.85 : 0.7}
      driftMode="push-in"
      driftScaleEnd={1.06}
      focusForeground={frame >= 35}
      focusWindow={[35, 275]}
      lowerLabel="ILLUSTRATIVE STORY"
      transitionOut={{ type: "dissolve", frames: 9 }}
    >
      <TopTitle
        setupLine="FROM DAYLIGHT TO"
        punchLine="TOTAL BLACKOUT"
        emotion="reveal"
      />

      <div
        style={{
          position: "absolute",
          top: "38%",
          left: 0,
          right: 0,
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        <SplitFlapCounter
          fromValue={2024}
          toValue={2040}
          startFrame={45}
          durationFrames={150}
          label="TIMELINE SHIFT"
          accentColor="#FFAE00"
          size="lg"
        />
      </div>
    </SceneStage>
  );
};

const Beat2ScanAndStamp: React.FC = () => {
  const stampDelay = 120; // Slam at 120 -> impact at 126

  return (
    <SceneStage
      mode="macro"
      lightingPreset="alert-red"
      lightingIntensity={0.45}
      driftMode="float"
      driftScaleEnd={1.05}
      focusForeground
      shakeAtFrame={stampDelay + 6}
      shakeMagnitude={3}
      transitionIn={{ type: "dissolve", frames: 9 }}
    >
      <TopTitle
        setupLine="EXPOSING THE"
        punchLine="HIDDEN SYSTEM"
        emotion="danger"
      />

      {/* LaserScanReveal Centerpiece (Strictly above bottom 25% safe zone) */}
      <div
        style={{
          position: "absolute",
          top: 490,
          left: 0,
          right: 0,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 32,
        }}
      >
        <LaserScanReveal
          width={860}
          height={480}
          startFrame={24}
          durationFrames={56}
          beamColor="#22D3EE"
          underlay={
            <div
              style={{
                width: "100%",
                height: "100%",
                backgroundColor: "#090D16",
                border: "2px solid rgba(56, 189, 248, 0.28)",
                borderRadius: 20,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <span
                style={{
                  fontFamily: bebasFont,
                  fontSize: 42,
                  letterSpacing: "6px",
                  color: "rgba(56, 189, 248, 0.45)",
                }}
              >
                SCANNING ARCHIVE...
              </span>
            </div>
          }
        >
          <div
            style={{
              position: "relative",
              width: "100%",
              height: "100%",
              backgroundColor: "#0F172A",
              border: "2px solid #22D3EE",
              borderRadius: 20,
              overflow: "hidden",
            }}
          >
            <Img
              src={staticFile("doom-mask/chris-evans.jpg")}
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                objectPosition: "50% 20%",
              }}
            />
            <div
              style={{
                position: "absolute",
                inset: 0,
                background:
                  "linear-gradient(180deg, rgba(8,12,24,0.1) 40%, rgba(8,12,24,0.88) 100%)",
              }}
            />
            <div
              style={{
                position: "absolute",
                bottom: 24,
                left: 28,
                right: 28,
                display: "flex",
                justifyContent: "space-between",
                alignItems: "flex-end",
              }}
            >
              <div>
                <div
                  style={{
                    fontFamily: bebasFont,
                    fontSize: 26,
                    letterSpacing: "3px",
                    color: "#22D3EE",
                  }}
                >
                  DOSSIER FILE #042
                </div>
                <div
                  style={{
                    fontFamily: `${antonFont}, Impact, sans-serif`,
                    fontSize: 46,
                    color: "#FFFFFF",
                    letterSpacing: "1.5px",
                  }}
                >
                  IDENTITY CONFIRMED
                </div>
              </div>
              <span
                style={{
                  padding: "6px 16px",
                  borderRadius: 8,
                  backgroundColor: "#22C55E",
                  fontFamily: bebasFont,
                  fontSize: 24,
                  letterSpacing: "2px",
                  color: "#05070D",
                }}
              >
                99.8% MATCH
              </span>
            </div>
          </div>
        </LaserScanReveal>

        {/* Secondary ForegroundSlide Evidence Cutout */}
        <ForegroundSlide
          from="bottom-right"
          delayFrames={75}
          rotateDeg={2.5}
          distance={460}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 20,
              padding: "16px 26px",
              backgroundColor: "rgba(15, 23, 42, 0.92)",
              border: "2px solid rgba(255, 255, 255, 0.2)",
              borderRadius: 18,
              width: 720,
            }}
          >
            <Img
              src={staticFile("doom-mask/doom-hooded.jpg")}
              style={{
                width: 112,
                height: 112,
                borderRadius: 12,
                objectFit: "cover",
                border: "2px solid #FFAE00",
              }}
            />
            <div>
              <div
                style={{
                  fontFamily: bebasFont,
                  fontSize: 24,
                  letterSpacing: "3px",
                  color: "#FFAE00",
                }}
              >
                CROSS-REFERENCED RECORD
              </div>
              <div
                style={{
                  fontFamily: `${antonFont}, Impact, sans-serif`,
                  fontSize: 38,
                  color: "#FFFFFF",
                  letterSpacing: "1.5px",
                }}
              >
                EVIDENCE LOCKED IN VAULT
              </div>
            </div>
          </div>
        </ForegroundSlide>
      </div>

      {/* RubberStamp Slam (2.2 -> 1.0 over 6 frames + 3px impact shake) */}
      <div
        style={{
          position: "absolute",
          top: 660,
          left: "50%",
          transform: "translateX(-50%)",
          zIndex: 40,
        }}
      >
        <RubberStamp
          text="CLASSIFIED"
          subText="ENGINE VERIFIED"
          delayFrames={stampDelay}
          color="#FF3B30"
          rotate={-9}
        />
      </div>
    </SceneStage>
  );
};

/**
 * 10-Second EngineShowcase Composition (1080x1920 @ 60fps, 600 frames):
 * Demonstrates Room Day/Night Crossfade, TopTitle, SplitFlapCounter,
 * LaserScanReveal, ForegroundSlide, RubberStamp, and AudioEngine with BGM dropout.
 */
export const EngineShowcase: React.FC = () => {
  return (
    <div
      style={{
        width: 1080,
        height: 1920,
        backgroundColor: "#05070D",
        position: "relative",
        overflow: "hidden",
      }}
    >
      <AudioEngine
        voiceoverSrc="doom-mask/voiceover.mp3"
        voiceoverVolume={1.0}
        playbackRate={1.06}
        bgmSrc="doom-mask/bgm-mystery.mp3"
        bgmVolume={0.08}
        dropouts={[{ startSec: 4.35, endSec: 5.35, dipVolume: 0.008, rampSec: 0.18 }]}
      />

      <Series>
        <Series.Sequence durationInFrames={280}>
          <Beat1RoomDayNight />
        </Series.Sequence>
        <Series.Sequence durationInFrames={320}>
          <Beat2ScanAndStamp />
        </Series.Sequence>
      </Series>
    </div>
  );
};
