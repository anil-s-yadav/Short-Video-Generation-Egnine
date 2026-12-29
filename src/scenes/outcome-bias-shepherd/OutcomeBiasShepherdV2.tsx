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

interface PillConfig {
  text: string;
  bg: string;
  border: string;
  color: string;
  glow: string;
  delay?: number;
  hideAfter?: number;
  pulse?: boolean;
}

const TOP_PILLS: Record<string, PillConfig> = {
  "01a": {
    text: "आधी भेड़ें खत्म!",
    bg: "linear-gradient(135deg, rgba(160, 18, 28, 0.94), rgba(95, 10, 16, 0.94))",
    border: "#FF5252",
    color: "#FFFFFF",
    glow: "rgba(255, 58, 58, 0.45)",
  },
  "01b": {
    text: "पर किसने बुलाया?",
    bg: "linear-gradient(135deg, rgba(78, 42, 8, 0.94), rgba(40, 22, 6, 0.94))",
    border: "#F59E0B",
    color: "#FDE68A",
    glow: "rgba(245, 158, 11, 0.40)",
  },
  "02": {
    text: "1 साल • 0 हमले ✓",
    bg: "linear-gradient(135deg, rgba(12, 58, 72, 0.92), rgba(8, 36, 48, 0.92))",
    border: "#2DD4BF",
    color: "#ECFEFF",
    glow: "rgba(45, 212, 191, 0.38)",
  },
  "03": {
    text: "वफादार पहरेदार",
    bg: "linear-gradient(135deg, rgba(8, 56, 82, 0.92), rgba(8, 32, 52, 0.92))",
    border: "#38BDF8",
    color: "#E0F2FE",
    glow: "rgba(56, 189, 248, 0.42)",
  },
  "05a": {
    text: "लालच का ट्रैप!",
    bg: "linear-gradient(135deg, rgba(126, 20, 18, 0.94), rgba(84, 48, 8, 0.94))",
    border: "#FFD43B",
    color: "#FFFFFF",
    glow: "rgba(255, 212, 59, 0.42)",
  },
  "09a": {
    text: "1 मेमना गायब!",
    bg: "linear-gradient(135deg, rgba(154, 22, 28, 0.94), rgba(92, 12, 16, 0.94))",
    border: "#FF5252",
    color: "#FFFFFF",
    glow: "rgba(255, 77, 77, 0.42)",
  },
  "09b": {
    text: "“ये कुत्ता बेकार है!”",
    bg: "linear-gradient(135deg, rgba(122, 18, 24, 0.94), rgba(66, 10, 14, 0.94))",
    border: "#FF6B6B",
    color: "#FFE4E6",
    glow: "rgba(255, 82, 82, 0.40)",
  },
  "11a": {
    text: "3 रात बाद...",
    bg: "rgba(12, 18, 28, 0.92)",
    border: "#94A3B8",
    color: "#F8FAFC",
    glow: "rgba(148, 163, 184, 0.35)",
  },
  "12b": {
    text: "रक्षा बंद ✕",
    bg: "rgba(42, 22, 26, 0.92)",
    border: "#F87171",
    color: "#FCA5A5",
    glow: "rgba(248, 113, 113, 0.30)",
  },
  "13a": {
    text: "सिक्योरिटी बंद ✕",
    bg: "linear-gradient(135deg, rgba(14, 52, 68, 0.92), rgba(50, 56, 66, 0.92))",
    border: "#64748B",
    color: "#E2E8F0",
    glow: "rgba(56, 189, 248, 0.28)",
  },
  "13b": {
    text: "पूरा डेटा साफ! ⚠️",
    bg: "linear-gradient(135deg, rgba(185, 22, 28, 0.96), rgba(112, 8, 14, 0.96))",
    border: "#FF5252",
    color: "#FFFFFF",
    glow: "rgba(255, 45, 45, 0.62)",
    pulse: true,
  },
  "15": {
    text: "रक्षा टूटी = कीमत दिखी",
    bg: "rgba(18, 14, 10, 0.88)",
    border: "#FFD43B",
    color: "#FFFFFF",
    glow: "rgba(255, 212, 59, 0.36)",
  },
};

const TopPill: React.FC<{ cfg: PillConfig; topPct?: number }> = ({ cfg, topPct = 11 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const start = cfg.delay ?? 0;
  if (frame < start) return null;
  if (cfg.hideAfter !== undefined && frame >= cfg.hideAfter) return null;

  const rel = frame - start;
  const pop = spring({ frame: rel, fps, config: { damping: 14, stiffness: 300, mass: 0.5 } });
  const baseScale = interpolate(pop, [0, 1], [0.78, 1.0]);
  const pulse = cfg.pulse ? 1 + 0.05 * Math.sin((rel / fps) * 18) : 1;
  const opacity = interpolate(rel, [0, 4], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <div
      style={{
        position: "absolute",
        top: `${topPct}%`,
        left: 72,
        right: 72,
        display: "flex",
        justifyContent: "center",
        pointerEvents: "none",
        zIndex: 70,
        opacity,
        transform: `scale(${(baseScale * pulse).toFixed(4)})`,
      }}
    >
      <div
        style={{
          padding: "13px 34px",
          borderRadius: 999,
          background: cfg.bg,
          border: `2.5px solid ${cfg.border}`,
          boxShadow: `0 10px 28px rgba(0, 0, 0, 0.55), 0 0 24px ${cfg.glow}`,
        }}
      >
        <span
          style={{
            fontFamily: V2_HINDI_FONT,
            fontWeight: 900,
            fontSize: 34,
            lineHeight: 1.2,
            letterSpacing: "0.01em",
            color: cfg.color,
            whiteSpace: "nowrap",
          }}
        >
          {cfg.text}
        </span>
      </div>
    </div>
  );
};

/** Clip 04: 3 crisp curved white graphic sound-wave arcs pulsing outward from the dog's bark direction (→) */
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

/** Clips 06a + 06b: Compact clean horizontal fuel/food gauge pill in upper safe zone */
const FoodGauge: React.FC<{ clipId: "06a" | "06b"; durationFrames: number }> = ({ clipId, durationFrames }) => {
  const frame = useCurrentFrame();
  const pct =
    clipId === "06a"
      ? interpolate(frame, [10, Math.min(58, durationFrames - 15)], [100, 50], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: Easing.out(Easing.cubic),
        })
      : interpolate(frame, [0, 18], [50, 10], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: Easing.out(Easing.cubic),
        });

  const barColor = pct > 72 ? "#22C55E" : pct > 30 ? "#F59E0B" : "#EF4444";
  const label = clipId === "06a" ? `${Math.round(pct)}%` : `10% • सिर्फ बासी रोटी`;

  return (
    <div
      style={{
        position: "absolute",
        top: "11%",
        left: 96,
        right: 96,
        display: "flex",
        justifyContent: "center",
        pointerEvents: "none",
        zIndex: 70,
      }}
    >
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 8,
          padding: "12px 26px",
          borderRadius: 22,
          backgroundColor: "rgba(12, 14, 18, 0.90)",
          border: `2.5px solid ${barColor}`,
          boxShadow: `0 10px 26px rgba(0,0,0,0.52), 0 0 20px ${barColor}44`,
          minWidth: 340,
        }}
      >
        <div
          style={{
            width: 300,
            height: 16,
            borderRadius: 999,
            backgroundColor: "rgba(255, 255, 255, 0.14)",
            overflow: "hidden",
          }}
        >
          <div
            style={{
              width: `${pct.toFixed(1)}%`,
              height: "100%",
              borderRadius: 999,
              backgroundColor: barColor,
              boxShadow: `0 0 12px ${barColor}`,
            }}
          />
        </div>
        <span
          style={{
            fontFamily: V2_HINDI_FONT,
            fontWeight: 900,
            fontSize: 28,
            color: clipId === "06b" ? "#FCA5A5" : "#FFFFFF",
            whiteSpace: "nowrap",
          }}
        >
          {label}
        </span>
      </div>
    </div>
  );
};

/** Clips 12a + 12b: Crisp cyan vertical pulse line & micro status tag */
const ShieldPulseAccent: React.FC<{ active: boolean }> = ({ active }) => {
  const frame = useCurrentFrame();
  const flicker = !active ? (Math.sin(frame * 1.45) > -0.25 ? 0.92 : 0.25) : 0.88 + 0.12 * Math.sin(frame * 0.35);
  const pulseY = ((frame * 12) % 680) + 560;

  return (
    <>
      <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, pointerEvents: "none", zIndex: 62 }}>
        <line
          x1="515"
          y1="490"
          x2="515"
          y2="1340"
          stroke={active ? "#38BDF8" : "#F87171"}
          strokeWidth="3.5"
          strokeDasharray="10 10"
          opacity={flicker * 0.52}
        />
        {active && <circle cx="515" cy={pulseY} r="9" fill="#7DD3FC" opacity={0.9} />}
      </svg>
      <div
        style={{
          position: "absolute",
          top: "38%",
          right: 136,
          padding: "8px 18px",
          borderRadius: 999,
          backgroundColor: active ? "rgba(8, 44, 62, 0.90)" : "rgba(56, 18, 22, 0.90)",
          border: `2px solid ${active ? "#38BDF8" : "#F87171"}`,
          opacity: flicker,
          pointerEvents: "none",
          zIndex: 65,
        }}
      >
        <span style={{ fontFamily: V2_HINDI_FONT, fontWeight: 900, fontSize: 24, color: active ? "#7DD3FC" : "#FCA5A5" }}>
          {active ? "चुपचाप रक्षा ✓" : "OFF ✕"}
        </span>
      </div>
    </>
  );
};

const ClipLayer: React.FC<{ spec: ClipSpec }> = ({ spec }) => {
  const frame = useCurrentFrame();
  const enterOpacity =
    spec.transitionIn === "dissolve"
      ? interpolate(frame, [0, 5], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })
      : 1;

  // Gentle push-in (all clips >= 1.20 around originY="10%" to completely hide Gemini stars & 05a white border!)
  const t = interpolate(frame, [0, Math.max(1, spec.durationFrames - 1)], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.sin),
  });
  const scale = interpolate(t, [0, 1], [spec.scaleFrom, spec.scaleTo]);

  // Smooth hold on final frame when required duration slightly exceeds clip/0.82
  const playable = Math.max(1, spec.playableFrames);
  const inHold = spec.holdTail && frame >= playable;

  // Clip 13b animated crimson edge vignette pulse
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

      {/* Minimalist Vector Motion Accents */}
      {spec.id === "04" && <BarkSoundWaves />}
      {spec.id === "06a" && <FoodGauge clipId="06a" durationFrames={spec.durationFrames} />}
      {spec.id === "06b" && <FoodGauge clipId="06b" durationFrames={spec.durationFrames} />}
      {spec.id === "12a" && <ShieldPulseAccent active />}
      {spec.id === "12b" && <ShieldPulseAccent active={false} />}

      {/* Clip 13b crimson alert edge vignette pulse */}
      {spec.id === "13b" && (
        <AbsoluteFill
          style={{
            boxShadow: `inset 0 0 140px rgba(239, 35, 60, ${breachPulse.toFixed(2)})`,
            pointerEvents: "none",
            zIndex: 60,
          }}
        />
      )}

      {/* Top-Center Airplane-Style Hindi Pill Badges */}
      {spec.id === "12a" ? (
        <>
          <TopPill
            cfg={{
              text: "पर रुकिए!",
              bg: "rgba(18, 22, 32, 0.94)",
              border: "#F59E0B",
              color: "#FDE68A",
              glow: "rgba(245, 158, 11, 0.42)",
              delay: 0,
              hideAfter: 36, // 1.2s
            }}
          />
          <TopPill
            cfg={{
              text: "आउटकम बायस",
              bg: "linear-gradient(135deg, rgba(10, 52, 74, 0.94), rgba(12, 34, 52, 0.94))",
              border: "#38BDF8",
              color: "#E0F2FE",
              glow: "rgba(56, 189, 248, 0.58)",
              delay: 36,
            }}
          />
        </>
      ) : spec.id === "15" ? (
        <>
          <TopPill cfg={{ ...TOP_PILLS["15"], hideAfter: Math.max(40, spec.durationFrames - 75) }} />
          <TopPill
            cfg={{
              text: "SUBSCRIBE • @raw.dreams",
              bg: "linear-gradient(135deg, #DC2626, #991B1B)",
              border: "#FFD43B",
              color: "#FFFFFF",
              glow: "rgba(255, 212, 59, 0.48)",
              delay: Math.max(40, spec.durationFrames - 75),
              pulse: true,
            }}
          />
        </>
      ) : TOP_PILLS[spec.id] ? (
        <TopPill cfg={TOP_PILLS[spec.id]} />
      ) : null}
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
  // Act 1 (01a–01b): Urgent suspense hit
  { src: "assets/bgm/rain-thriller.mp3", from: 0, dur: 215, vol: 0.12, fadeIn: 4, fadeOut: 15 },
  // Act 2 (02–04): Warm hopeful/heroic pulse
  { src: "assets/bgm/Silent Partner - Calm.mp3", from: 200, dur: 320, startFrom: 90, vol: 0.1, fadeIn: 15, fadeOut: 15 },
  // Act 3 (05a–11b): Creeping tension building to climax on 11a–11b
  { src: "assets/bgm/Anno Domini Beats - Sinister.mp3", from: 505, dur: 1110, startFrom: 240, vol: 0.12, fadeIn: 18, fadeOut: 18 },
  // Act 4 (12a–13b): Sleek modern explainer/tech beat (Airplane Short tone)
  { src: "assets/bgm/investigative-pulse.mp3", from: 1598, dur: 480, startFrom: 60, vol: 0.11, fadeIn: 15, fadeOut: 18 },
  // Act 5 (14a–15): Soft emotional ambient close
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
  { src: "assets/sfx/ui-pop.mp3", from: 1602, dur: 12, vol: 0.15 },        // 12a "पर रुकिए!"
  { src: "assets/sfx/ui-pop.mp3", from: 1638, dur: 12, vol: 0.15 },        // 12a "आउटकम बायस"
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
      {/* Primary Hindi narration (1.0 volume, crystal clear) */}
      <Audio
        src={staticFile(timelineData.audioFile)}
        volume={(f) =>
          interpolate(f, [fadeOutStart, totalFrames], [1.0, 0.0], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          })
        }
      />

      {/* 5-Act Real MP3 BGM Beds */}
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

      {/* Grounded Foley SFX */}
      {FOLEY_SFX.map((cue, i) => (
        <Sequence key={`sfx-${i}`} from={cue.from} durationInFrames={cue.dur} layout="none">
          <Audio src={staticFile(cue.src)} volume={cue.vol} />
        </Sequence>
      ))}

      {/* 24 Cohesive 2D Cel-Shaded Clips */}
      {clips.map((spec) => {
        const padOut = spec.id === "15" ? 0 : 5; // keeps outgoing frame under incoming 5f dissolves
        const dur = Math.min(totalFrames - spec.startFrame, spec.durationFrames + padOut);
        return (
          <Sequence key={spec.id} from={spec.startFrame} durationInFrames={dur} premountFor={10}>
            <ClipLayer spec={spec} />
          </Sequence>
        );
      })}

      {/* Soft bottom dark gradient scrim for snow/bright legibility */}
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

      {/* Crisp 2–4 Word Synced Hindi Captions */}
      <SyncedHindiCaptions captions={timelineData.captions as CaptionChunk[]} />
    </AbsoluteFill>
  );
};
