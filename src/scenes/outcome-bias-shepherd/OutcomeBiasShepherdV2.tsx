import React from "react";
import {
  AbsoluteFill,
  Audio,
  Easing,
  Freeze,
  OffthreadVideo,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { loadFont as loadNotoSansDevanagari } from "@remotion/google-fonts/NotoSansDevanagari";
import { loadFont as loadMontserrat } from "@remotion/google-fonts/Montserrat";
import timelineData from "../../data/outcome_bias_shepherd_v2_timeline.json";

const { fontFamily: devFont } = loadNotoSansDevanagari("normal", {
  weights: ["700", "800", "900"],
  subsets: ["devanagari", "latin"],
  ignoreTooManyRequestsWarning: true,
});

const { fontFamily: uiFont } = loadMontserrat("normal", {
  weights: ["700", "800", "900"],
  subsets: ["latin"],
  ignoreTooManyRequestsWarning: true,
});

export const V2_HINDI_FONT = `${devFont}, ${uiFont}, sans-serif`;
export const V2_UI_FONT = `${uiFont}, ${devFont}, sans-serif`;

interface ClipSpec {
  index: number;
  id: string;
  name: string;
  clip: string;
  startFrame: number;
  endFrame: number;
  durationFrames: number;
  playbackRate: number;
  playableFrames: number;
  holdTail: boolean;
  transitionIn: string;
  scaleFrom: number;
  scaleTo: number;
}

interface CaptionWord {
  word: string;
  startFrame: number;
  endFrame: number;
  highlightColor?: string | null;
}

interface CaptionChunk {
  id: number;
  sceneId: number;
  text: string;
  startFrame: number;
  endFrame: number;
  words: CaptionWord[];
}

interface HudBadgeProps {
  text: string;
  subTag?: string;
  enterFrame?: number;
  instantFrame0?: boolean;
  top?: string;
  bgColor: string;
  borderColor: string;
  glowColor: string;
  color?: string;
  subTagColor?: string;
  fontSize?: number;
  pulse?: boolean;
  isEnglish?: boolean;
}

/**
 * Clean Shorts HUD badge matching the repo's new HindiHudBadge standard:
 * solid high-contrast fill, crisp 18px radius (no oval brown gradients / clutter),
 * strictly inside the mobile Shorts safe zone (top >= 18%, right >= 156px).
 */
const CleanHudBadge: React.FC<HudBadgeProps> = ({
  text,
  subTag,
  enterFrame = 0,
  instantFrame0 = false,
  top = "18%",
  bgColor,
  borderColor,
  glowColor,
  color = "#FFFFFF",
  subTagColor = "#FACC15",
  fontSize = 50,
  pulse = false,
  isEnglish = false,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  if (frame < enterFrame) return null;

  const rel = frame - enterFrame;
  const pop = instantFrame0
    ? spring({ frame: frame + 6, fps, config: { damping: 14, stiffness: 280, mass: 0.65 } })
    : spring({ frame: rel, fps, config: { damping: 13, stiffness: 270, mass: 0.65 } });

  const inOpacity = instantFrame0 ? 1 : interpolate(rel, [0, 3], [0, 1], { extrapolateRight: "clamp" });
  const pulseScale = pulse ? 1 + Math.sin(rel * 0.34) * 0.035 : 1;
  const scale =
    (instantFrame0 ? interpolate(pop, [0, 1], [0.95, 1]) : interpolate(pop, [0, 1], [0.8, 1])) * pulseScale;

  return (
    <div
      style={{
        position: "absolute",
        top,
        left: 72,
        right: 72,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 10,
        zIndex: 70,
        pointerEvents: "none",
        opacity: inOpacity,
        transform: `scale(${scale.toFixed(4)})`,
      }}
    >
      <div
        style={{
          backgroundColor: bgColor,
          border: `3.5px solid ${borderColor}`,
          borderRadius: 18,
          padding: "12px 30px",
          boxShadow: `0 12px 34px ${glowColor}, 0 6px 18px rgba(0, 0, 0, 0.68)`,
          maxWidth: "100%",
        }}
      >
        <span
          style={{
            display: "inline-block",
            fontFamily: isEnglish ? V2_UI_FONT : V2_HINDI_FONT,
            fontWeight: 900,
            fontSize,
            lineHeight: 1.24,
            letterSpacing: isEnglish ? "0.06em" : "0.01em",
            color,
            textAlign: "center",
            WebkitTextStroke: "2px rgba(4, 6, 12, 0.32)",
            paintOrder: "stroke fill",
            textShadow: "0 4px 12px rgba(0, 0, 0, 0.72)",
            whiteSpace: "nowrap",
          }}
        >
          {text}
        </span>
      </div>

      {subTag && (
        <div
          style={{
            backgroundColor: "rgba(6, 12, 24, 0.92)",
            border: `2.5px solid ${subTagColor}`,
            borderRadius: 999,
            padding: "6px 24px",
            boxShadow: "0 8px 22px rgba(0, 0, 0, 0.65)",
          }}
        >
          <span
            style={{
              display: "inline-block",
              fontFamily: V2_HINDI_FONT,
              fontWeight: 800,
              fontSize: Math.round(fontSize * 0.58),
              lineHeight: 1.26,
              color: subTagColor,
              whiteSpace: "nowrap",
            }}
          >
            {subTag}
          </span>
        </div>
      )}
    </div>
  );
};

/** Clip 04: crisp white curved sound-wave arcs radiating directly from the dog's roaring mouth */
const BarkSoundWaves: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const burst = (frame - 18) % 42;
  if (frame < 18) return null;

  return (
    <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, pointerEvents: "none", zIndex: 62 }}>
      {[0, 1, 2].map((i) => {
        const age = burst - i * 5;
        if (age < 0 || age > 22) return null;
        const p = age / 22;
        const r = 46 + p * 165;
        const op = (1 - p) * 0.88;
        const cx = 760;
        const cy = 1045;
        return (
          <path
            key={i}
            d={`M ${cx + r * 0.58} ${cy - r * 0.72} A ${r} ${r} 0 0 1 ${cx + r * 0.58} ${cy + r * 0.72}`}
            fill="none"
            stroke="#FFFFFF"
            strokeWidth={7 * (1 - p * 0.45)}
            strokeLinecap="round"
            opacity={op}
            style={{ filter: `drop-shadow(0 0 ${Math.round(8 / (fps / 30))}px rgba(255,255,255,0.65))` }}
          />
        );
      })}
    </svg>
  );
};

const ClipLayer: React.FC<{ spec: ClipSpec }> = ({ spec }) => {
  const frame = useCurrentFrame();
  const enterOpacity =
    spec.transitionIn === "dissolve"
      ? interpolate(frame, [0, 5], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })
      : 1;

  // All clips >= 1.20 around originY="10%" to completely hide Gemini stars & 05a white border
  const t = interpolate(frame, [0, Math.max(1, spec.durationFrames - 1)], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.sin),
  });
  const scale = interpolate(t, [0, 1], [spec.scaleFrom, spec.scaleTo]);

  const playable = Math.max(1, spec.playableFrames);
  const inHold = spec.holdTail && frame >= playable;
  const breachPulse = spec.id === "13b" ? 0.25 + 0.35 * Math.abs(Math.sin(frame * 0.45)) : 0;

  return (
    <AbsoluteFill style={{ opacity: enterOpacity, overflow: "hidden", backgroundColor: "#0A0C10" }}>
      <AbsoluteFill
        style={{
          transform: `scale(${scale.toFixed(4)})`,
          transformOrigin: "50% 10%",
        }}
      >
        {inHold ? (
          <Freeze frame={playable - 1}>
            <OffthreadVideo
              src={staticFile(spec.clip)}
              playbackRate={spec.playbackRate}
              muted
              volume={0}
              style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "center center" }}
            />
          </Freeze>
        ) : (
          <OffthreadVideo
            src={staticFile(spec.clip)}
            playbackRate={spec.playbackRate}
            muted
            volume={0}
            style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "center center" }}
          />
        )}
      </AbsoluteFill>

      {/* Pure motion accents (no cluttered text boxes) */}
      {spec.id === "04" && <BarkSoundWaves />}
      {spec.id === "13b" && (
        <AbsoluteFill
          style={{
            boxShadow: `inset 0 0 140px rgba(239, 35, 60, ${breachPulse.toFixed(2)})`,
            pointerEvents: "none",
            zIndex: 60,
          }}
        />
      )}

      {/* Minimal, high-impact HindiHudBadge callouts ONLY on the 4 essential beats */}
      {spec.id === "01a" && (
        <CleanHudBadge
          text="आधी भेड़ें खत्म!"
          instantFrame0
          top="18%"
          bgColor="rgba(220, 38, 38, 0.94)"
          borderColor="rgba(254, 202, 202, 0.94)"
          glowColor="rgba(220, 38, 38, 0.68)"
          fontSize={50}
        />
      )}
      {spec.id === "12a" && (
        <CleanHudBadge
          text="OUTCOME BIAS"
          subTag="आउटकम बायस"
          enterFrame={36}
          top="18%"
          bgColor="rgba(6, 12, 24, 0.92)"
          borderColor="#38BDF8"
          glowColor="rgba(56, 189, 248, 0.56)"
          subTagColor="#FACC15"
          fontSize={48}
          isEnglish
        />
      )}
      {spec.id === "13b" && (
        <CleanHudBadge
          text="पूरा डेटा साफ!"
          top="18%"
          bgColor="rgba(220, 38, 38, 0.95)"
          borderColor="rgba(254, 202, 202, 0.95)"
          glowColor="rgba(220, 38, 38, 0.72)"
          fontSize={50}
          pulse
        />
      )}
      {spec.id === "15" && (
        <CleanHudBadge
          text="SUBSCRIBE"
          subTag="@raw.dreams"
          enterFrame={Math.max(40, spec.durationFrames - 75)}
          top="18%"
          bgColor="rgba(220, 38, 38, 0.95)"
          borderColor="#FACC15"
          glowColor="rgba(250, 204, 21, 0.52)"
          subTagColor="#FACC15"
          fontSize={48}
          pulse
          isEnglish
        />
      )}
    </AbsoluteFill>
  );
};

/** Clean Synced Hindi Captions in Shorts Safe Zone (`bottom: 23%`, max-width `84%`) */
const SyncedHindiCaptions: React.FC<{ captions: CaptionChunk[] }> = ({ captions }) => {
  const frame = useCurrentFrame();
  const active = [...captions].reverse().find((c) => frame >= c.startFrame && frame <= c.endFrame);
  if (!active) return null;

  const isCyanZone = frame >= 1602 && frame < 2007; // Clips 12a–13a
  const activeColor = isCyanZone ? "#38BDF8" : "#FFD43B";
  const rel = frame - active.startFrame;
  const pop = interpolate(rel, [0, 3], [0.94, 1.0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  return (
    <div
      style={{
        position: "absolute",
        bottom: "23%",
        left: "8%",
        right: "8%",
        display: "flex",
        flexWrap: "wrap",
        justifyContent: "center",
        alignItems: "center",
        gap: "6px 26px",
        transform: `scale(${pop.toFixed(4)})`,
        pointerEvents: "none",
        zIndex: 82,
      }}
    >
      {active.words.map((w, idx) => {
        const isCurrent = frame >= w.startFrame && frame <= w.endFrame;
        const color = isCurrent ? activeColor : "#FFFFFF";
        return (
          <span
            key={`${active.id}-${idx}`}
            style={{
              display: "inline-block",
              fontFamily: V2_HINDI_FONT,
              fontWeight: 900,
              fontSize: 58,
              lineHeight: 1.3,
              color,
              margin: isCurrent ? "0 4px" : "0",
              transform: `scale(${isCurrent ? 1.07 : 1.0})`,
              WebkitTextStroke: "7px rgba(6, 8, 12, 0.96)",
              paintOrder: "stroke fill",
              textShadow: isCurrent
                ? `0 5px 16px rgba(0,0,0,0.92), 0 0 18px ${activeColor}66`
                : "0 5px 16px rgba(0,0,0,0.92)",
            }}
          >
            {w.word}
          </span>
        );
      })}
    </div>
  );
};

interface AudioBed {
  src: string;
  from: number;
  dur: number;
  startFrom?: number;
  vol: number;
  fadeIn: number;
  fadeOut: number;
}

const BGM_ACTS: AudioBed[] = [
  { src: "assets/bgm/rain-thriller.mp3", from: 0, dur: 215, vol: 0.12, fadeIn: 4, fadeOut: 15 },
  { src: "assets/bgm/Silent Partner - Calm.mp3", from: 200, dur: 320, startFrom: 90, vol: 0.1, fadeIn: 15, fadeOut: 15 },
  { src: "assets/bgm/Anno Domini Beats - Sinister.mp3", from: 505, dur: 1110, startFrom: 240, vol: 0.12, fadeIn: 18, fadeOut: 18 },
  { src: "assets/bgm/investigative-pulse.mp3", from: 1598, dur: 480, startFrom: 60, vol: 0.11, fadeIn: 15, fadeOut: 18 },
  { src: "assets/bgm/Silent Partner - Calm.mp3", from: 2062, dur: 365, startFrom: 900, vol: 0.11, fadeIn: 18, fadeOut: 26 },
];

const FOLEY_SFX = [
  { src: "assets/sfx/door-slam.mp3", from: 0, dur: 24, vol: 0.18 },        // 01a wood snap
  { src: "assets/sfx/sub_boom.wav", from: 106, dur: 26, vol: 0.2 },        // 01b bass hit
  { src: "assets/sfx/sub_boom.wav", from: 434, dur: 22, vol: 0.22 },       // 04 deep bark punch
  { src: "assets/sfx/whoosh.wav", from: 434, dur: 12, vol: 0.12 },         // 04 bark air
  { src: "assets/sfx/chime.mp3", from: 561, dur: 18, vol: 0.16 },          // 05a coin clink
  { src: "assets/sfx/soft-whoosh.mp3", from: 941, dur: 18, vol: 0.14 },    // 07b bush rustle
  { src: "assets/sfx/chime.mp3", from: 1337, dur: 18, vol: 0.15 },         // 10 coin clink
  { src: "assets/sfx/air-hiss.mp3", from: 1410, dur: 45, vol: 0.12 },      // 11a winter wind
  { src: "assets/sfx/sub_boom.wav", from: 1410, dur: 28, vol: 0.18 },      // 11a climax hit
  { src: "assets/sfx/soft-whoosh.mp3", from: 1602, dur: 18, vol: 0.15 },   // 12a shift whoosh
  { src: "assets/sfx/ui-pop.mp3", from: 1638, dur: 12, vol: 0.15 },        // 12a OUTCOME BIAS
  { src: "assets/sfx/relay-snap.mp3", from: 1958, dur: 14, vol: 0.16 },    // 13a security OFF click
  { src: "assets/sfx/electric-zap.mp3", from: 2007, dur: 14, vol: 0.15 },  // 13b breach spark
  { src: "assets/sfx/spam_pings.wav", from: 2012, dur: 22, vol: 0.13 },    // 13b short alarm pulse
  { src: "assets/sfx/air-hiss.mp3", from: 2067, dur: 175, vol: 0.05 },     // 14a–14b soft rain
  { src: "assets/sfx/success-ding.mp3", from: 2355, dur: 26, vol: 0.14 },  // 15 subscribe chime
];

export const OutcomeBiasShepherdV2: React.FC = () => {
  const clips = timelineData.clips as ClipSpec[];
  const totalFrames = timelineData.totalFrames;
  const fadeOutStart = totalFrames - 18;

  return (
    <AbsoluteFill style={{ backgroundColor: "#0A0C10", overflow: "hidden" }}>
      <Audio
        src={staticFile(timelineData.audioFile)}
        volume={(f) =>
          interpolate(f, [fadeOutStart, totalFrames], [1.0, 0.0], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          })
        }
      />

      {BGM_ACTS.map((bed, i) => (
        <Sequence key={i} from={bed.from} durationInFrames={bed.dur} layout="none">
          <Audio
            src={staticFile(bed.src)}
            startFrom={bed.startFrom ?? 0}
            loop
            volume={(f) => {
              const iMul = interpolate(f, [0, bed.fadeIn], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
              const oMul = interpolate(f, [Math.max(0, bed.dur - bed.fadeOut), bed.dur], [1, 0], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              });
              return bed.vol * Math.min(iMul, oMul);
            }}
          />
        </Sequence>
      ))}

      {FOLEY_SFX.map((cue, i) => (
        <Sequence key={`sfx-${i}`} from={cue.from} durationInFrames={cue.dur} layout="none">
          <Audio src={staticFile(cue.src)} volume={cue.vol} />
        </Sequence>
      ))}

      {clips.map((spec) => {
        const padOut = spec.id === "15" ? 0 : 5;
        const dur = Math.min(totalFrames - spec.startFrame, spec.durationFrames + padOut);
        return (
          <Sequence key={spec.id} from={spec.startFrame} durationInFrames={dur} premountFor={10}>
            <ClipLayer spec={spec} />
          </Sequence>
        );
      })}

      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 0,
          height: "32%",
          background: "linear-gradient(180deg, rgba(0,0,0,0) 0%, rgba(0,0,0,0.72) 100%)",
          pointerEvents: "none",
          zIndex: 75,
        }}
      />

      <SyncedHindiCaptions captions={timelineData.captions as CaptionChunk[]} />
    </AbsoluteFill>
  );
};
