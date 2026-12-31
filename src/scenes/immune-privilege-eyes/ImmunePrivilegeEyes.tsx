import React from "react";
import {
  AbsoluteFill,
  Audio,
  Easing,
  Freeze,
  Img,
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
import timelineData from "../../data/immune_privilege_eyes_timeline.json";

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

export const IMMUNE_HINDI_FONT = `${devFont}, ${uiFont}, sans-serif`;
export const IMMUNE_UI_FONT = `${uiFont}, ${devFont}, sans-serif`;

interface SceneItem {
  index: number;
  slug: string;
  mediaType: "video" | "image";
  mediaPath: string;
  startSec: number;
  endSec: number;
  durationSec: number;
  startFrame: number;
  endFrame: number;
  durationFrames: number;
  text: string;
}

interface CaptionWord {
  word: string;
  startFrame: number;
  endFrame: number;
}

interface CaptionChunk {
  id: number;
  sceneIndex: number;
  slug: string;
  text: string;
  startFrame: number;
  endFrame: number;
  words: CaptionWord[];
}

/** Clean damped micro camera shake */
const computeShake = (frame: number, atFrame: number, durFrames: number, px: number) => {
  if (frame < atFrame || frame >= atFrame + durFrames) return { x: 0, y: 0 };
  const s = frame - atFrame;
  const decay = 1 - s / durFrames;
  const dirs = [
    [1, -0.7],
    [-1, 0.85],
    [0.8, 0.65],
    [-0.9, -0.6],
    [0.7, -0.8],
    [-0.6, 0.7],
  ];
  const [dx, dy] = dirs[s % dirs.length];
  return { x: dx * px * decay, y: dy * px * decay };
};

/** Clean high-contrast Shorts HUD badge (18px radius, solid fill, zero cluttered oval brown gradients) */
const CleanBadge: React.FC<{
  text: string;
  bgColor: string;
  borderColor: string;
  glowColor: string;
  color?: string;
  instantFrame0?: boolean;
  pulse?: boolean;
  fontSize?: number;
  sideInset?: number;
  padding?: string;
}> = ({
  text,
  bgColor,
  borderColor,
  glowColor,
  color = "#FFFFFF",
  instantFrame0 = false,
  pulse = false,
  fontSize = 44,
  sideInset = 64,
  padding = "11px 28px",
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const pop = instantFrame0
    ? spring({ frame: frame + 6, fps, config: { damping: 14, stiffness: 280, mass: 0.6 } })
    : spring({ frame, fps, config: { damping: 13, stiffness: 280, mass: 0.6 } });
  const inOpacity = instantFrame0 ? 1 : interpolate(frame, [0, 3], [0, 1], { extrapolateRight: "clamp" });
  const pulseMul = pulse ? 1 + Math.sin(frame * 0.36) * 0.035 : 1;
  const scale = (instantFrame0 ? interpolate(pop, [0, 1], [0.96, 1]) : interpolate(pop, [0, 1], [0.82, 1])) * pulseMul;

  return (
    <div
      style={{
        position: "absolute",
        top: "10.5%",
        left: sideInset,
        right: sideInset,
        display: "flex",
        justifyContent: "center",
        pointerEvents: "none",
        zIndex: 72,
        opacity: inOpacity,
        transform: `scale(${scale.toFixed(4)})`,
      }}
    >
      <div
        style={{
          backgroundColor: bgColor,
          border: `3.5px solid ${borderColor}`,
          borderRadius: 18,
          padding,
          boxShadow: `0 12px 32px ${glowColor}, 0 6px 18px rgba(0, 0, 0, 0.72)`,
        }}
      >
        <span
          style={{
            display: "inline-block",
            fontFamily: IMMUNE_HINDI_FONT,
            fontWeight: 900,
            fontSize,
            lineHeight: 1.24,
            color,
            textAlign: "center",
            WebkitTextStroke: "2px rgba(4, 6, 12, 0.32)",
            paintOrder: "stroke fill",
            textShadow: "0 4px 12px rgba(0, 0, 0, 0.7)",
            whiteSpace: "nowrap",
          }}
        >
          {text}
        </span>
      </div>
    </div>
  );
};

/** Clip 15: animated timeline counter badge (2 हफ्ते -> 10 साल -> 30 साल बाद!) */
const TimelineCounterBadge: React.FC = () => {
  const frame = useCurrentFrame(); // scene 15 local frame (starts at 1455; "दो हफ्ते"=5, "तीस साल"=36)
  const label = frame < 22 ? "2 हफ्ते" : frame < 36 ? "10 साल" : "30 साल बाद!";
  const isFinal = frame >= 36;
  const pop = spring({
    frame: frame < 22 ? frame : frame < 36 ? frame - 22 : frame - 36,
    fps: 30,
    config: { damping: 12, stiffness: 320, mass: 0.5 },
  });
  const sc = interpolate(pop, [0, 1], [0.82, 1.0]);

  return (
    <div
      style={{
        position: "absolute",
        top: "10.5%",
        left: 64,
        right: 64,
        display: "flex",
        justifyContent: "center",
        pointerEvents: "none",
        zIndex: 72,
        transform: `scale(${sc.toFixed(4)})`,
      }}
    >
      <div
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: 14,
          backgroundColor: isFinal ? "rgba(185, 28, 28, 0.94)" : "rgba(10, 14, 22, 0.92)",
          border: `3.5px solid ${isFinal ? "#FCA5A5" : "#F59E0B"}`,
          borderRadius: 18,
          padding: "11px 28px",
          boxShadow: isFinal
            ? "0 12px 32px rgba(220, 38, 38, 0.68), 0 6px 18px rgba(0,0,0,0.72)"
            : "0 12px 32px rgba(245, 158, 11, 0.35), 0 6px 18px rgba(0,0,0,0.72)",
        }}
      >
        <svg width="34" height="34" viewBox="0 0 24 24" fill="none">
          <circle cx="12" cy="12" r="9.5" stroke={isFinal ? "#FECACA" : "#FCD34D"} strokeWidth="2.4" />
          <path d="M12 7V12L15.5 14" stroke="#FFFFFF" strokeWidth="2.4" strokeLinecap="round" />
        </svg>
        <span
          style={{
            fontFamily: IMMUNE_HINDI_FONT,
            fontWeight: 900,
            fontSize: 44,
            color: "#FFFFFF",
            whiteSpace: "nowrap",
          }}
        >
          {label}
        </span>
      </div>
    </div>
  );
};

/** Clip 03: sharp crimson horizontal visor-glint streak across center */
const VisorGlint: React.FC = () => {
  const frame = useCurrentFrame();
  if (frame > 18) return null;
  const x = interpolate(frame, [0, 18], [-1200, 1200], { extrapolateRight: "clamp" });
  const op = interpolate(frame, [0, 4, 14, 18], [0, 0.92, 0.8, 0], { extrapolateRight: "clamp" });
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: "47%",
        width: 1100,
        height: 10,
        background: "linear-gradient(90deg, transparent, #FF2A2A, #FFFFFF, #FF2A2A, transparent)",
        boxShadow: "0 0 28px #FF2A2A",
        opacity: op,
        pointerEvents: "none",
        zIndex: 62,
      }}
    />
  );
};

/** Clip 04: cyan SVG radar pulses along neck/head + red blind-spot dashed ring on eyeball */
const RadarBlindSpotOverlay: React.FC<{ dur: number }> = ({ dur }) => {
  const frame = useCurrentFrame();
  const yTravel = interpolate(frame % 48, [0, 47], [1320, 740]);
  const rPulse = 1 + 0.08 * Math.sin(frame * 0.35);
  const fade = interpolate(frame, [0, 6, dur - 4, dur], [0, 1, 1, 0.85], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, pointerEvents: "none", zIndex: 62, opacity: fade }}>
      <circle cx="545" cy={yTravel} r={46 + (1320 - yTravel) * 0.25} fill="none" stroke="#22D3EE" strokeWidth="4" opacity={interpolate(yTravel, [740, 1320], [0.1, 0.85])} />
      <line x1="420" y1={yTravel} x2="670" y2={yTravel} stroke="#38BDF8" strokeWidth="2.5" strokeDasharray="8 10" opacity="0.65" />
      <g transform={`translate(268 1005) scale(${rPulse.toFixed(3)})`}>
        <circle cx="0" cy="0" r="96" fill="rgba(239, 35, 60, 0.14)" stroke="#FF3B30" strokeWidth="5" strokeDasharray="14 10" />
        <line x1="-26" y1="-26" x2="26" y2="26" stroke="#FF3B30" strokeWidth="5.5" strokeLinecap="round" />
        <line x1="26" y1="-26" x2="-26" y2="26" stroke="#FF3B30" strokeWidth="5.5" strokeLinecap="round" />
      </g>
    </svg>
  );
};

/** Clip 10: shimmering translucent cyan hexagonal shield arc */
const HexShieldArc: React.FC = () => {
  const frame = useCurrentFrame();
  const dashOff = -frame * 5;
  const glow = 0.55 + 0.3 * Math.sin(frame * 0.22);
  return (
    <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, pointerEvents: "none", zIndex: 62 }}>
      <circle
        cx="515"
        cy="1145"
        r="545"
        fill="none"
        stroke="#22D3EE"
        strokeWidth="6"
        strokeDasharray="28 20"
        strokeDashoffset={dashOff}
        opacity={glow}
        style={{ filter: "drop-shadow(0 0 16px rgba(34, 211, 238, 0.85))" }}
      />
      <circle
        cx="515"
        cy="1145"
        r="582"
        fill="none"
        stroke="#7DD3FC"
        strokeWidth="3"
        strokeDasharray="12 24"
        strokeDashoffset={-dashOff * 0.7}
        opacity={glow * 0.72}
      />
    </svg>
  );
};

/** Clip 13: glowing crimson dashed flow arrows surging left -> right across nasal bridge */
const EyeAttackFlowArrows: React.FC = () => {
  const frame = useCurrentFrame();
  const dash = -frame * 7;
  const pulse = 0.28 + 0.25 * Math.abs(Math.sin(frame * 0.35));
  return (
    <>
      <AbsoluteFill style={{ boxShadow: `inset 0 0 130px rgba(239, 35, 60, ${pulse.toFixed(2)})`, pointerEvents: "none", zIndex: 60 }} />
      <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, pointerEvents: "none", zIndex: 62 }}>
        <path
          d="M 370 965 Q 540 915 705 965"
          fill="none"
          stroke="#FF3B30"
          strokeWidth="8"
          strokeDasharray="18 14"
          strokeDashoffset={dash}
          strokeLinecap="round"
          style={{ filter: "drop-shadow(0 0 12px rgba(255,59,48,0.9))" }}
        />
        <path
          d="M 375 995 Q 540 1040 705 990"
          fill="none"
          stroke="#FF6B6B"
          strokeWidth="5"
          strokeDasharray="12 12"
          strokeDashoffset={dash * 1.1}
          strokeLinecap="round"
        />
        <polygon points="722,968 688,948 692,984" fill="#FF3B30" />
      </svg>
    </>
  );
};

/** Clip 14: sharp crimson iris glint flare on "खौफनाक" (global 1340 => local 15) */
const IrisGlintFlare: React.FC = () => {
  const frame = useCurrentFrame();
  if (frame < 12 || frame > 48) return null;
  const rel = frame - 12;
  const op = interpolate(rel, [0, 5, 18, 36], [0, 1, 0.72, 0], { extrapolateRight: "clamp" });
  const sc = interpolate(rel, [0, 6, 36], [0.4, 1.3, 0.8], { extrapolateRight: "clamp" });
  return (
    <div
      style={{
        position: "absolute",
        left: 758,
        top: 938,
        width: 78,
        height: 78,
        transform: `translate(-50%, -50%) scale(${sc.toFixed(3)})`,
        opacity: op,
        pointerEvents: "none",
        zIndex: 66,
      }}
    >
      <div style={{ position: "absolute", left: 36, top: 0, width: 6, height: 78, background: "#FF2A2A", boxShadow: "0 0 22px #FF2A2A", borderRadius: 999 }} />
      <div style={{ position: "absolute", top: 36, left: 0, height: 6, width: 78, background: "#FF2A2A", boxShadow: "0 0 22px #FF2A2A", borderRadius: 999 }} />
      <div style={{ position: "absolute", left: 26, top: 26, width: 26, height: 26, borderRadius: 999, background: "#FFFFFF", boxShadow: "0 0 24px #FF2A2A" }} />
    </div>
  );
};

const SceneRenderer: React.FC<{ scene: SceneItem }> = ({ scene }) => {
  const frame = useCurrentFrame();
  const dur = Math.max(1, scene.durationFrames);
  const t = interpolate(frame, [0, Math.max(1, dur - 1)], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.sin),
  });

  // Subtle 2-frame impact flashes ONLY on clips 03, 08, 11
  const flashOp =
    scene.index === 3 || scene.index === 11
      ? interpolate(frame, [0, 2], [0.42, 0], { extrapolateRight: "clamp" })
      : scene.index === 8
      ? interpolate(frame, [0, 2], [0.38, 0], { extrapolateRight: "clamp" })
      : 0;
  const flashColor = scene.index === 3 ? "#FF2A2A" : "#FFFFFF";

  // Damped micro-shake on clip_08 and clip_11
  const shake =
    scene.index === 8 || scene.index === 11
      ? computeShake(frame, 0, 8, 7)
      : { x: 0, y: 0 };

  // Media transform (processed mp4 already cropped 1.22x; stills use >= 1.22x at origin 50% 8% to hide Gemini stars & clip_04 border)
  let scale = 1.02;
  let tx = 0;
  let ty = 0;
  let origin = "50% 50%";

  if (scene.mediaType === "video") {
    scale = interpolate(t, [0, 1], [1.01, 1.05]);
  } else {
    origin = "50% 8%";
    switch (scene.index) {
      case 2: // slow push-in
        scale = interpolate(t, [0, 1], [1.22, 1.31]);
        break;
      case 3: { // punchy spring zoom-in over first 0.35s (11f)
        const sp = spring({ frame, fps: 30, config: { damping: 14, stiffness: 320, mass: 0.55 } });
        scale = interpolate(sp, [0, 1], [1.22, 1.34]);
        break;
      }
      case 4: // slow horizontal pan
        scale = 1.26;
        tx = interpolate(t, [0, 1], [16, -16]);
        break;
      case 5: // calm push-in
        scale = interpolate(t, [0, 1], [1.22, 1.28]);
        break;
      case 7: // vertical parallax drift
        scale = 1.26;
        ty = interpolate(t, [0, 1], [14, -14]);
        break;
      case 10: // serene push-in
        scale = interpolate(t, [0, 1], [1.22, 1.28]);
        break;
      case 13: // urgent L -> R camera pan
        scale = 1.28;
        tx = interpolate(t, [0, 1], [28, -28]);
        break;
      case 14: // dead-still Death-Note slow zoom
        scale = interpolate(t, [0, 1], [1.22, 1.26]);
        break;
      case 15: // eerie pull-back
        scale = interpolate(t, [0, 1], [1.31, 1.22]);
        break;
      default:
        scale = interpolate(t, [0, 1], [1.22, 1.26]);
    }
  }

  // Video playbackRate clamped cleanly between 0.85 and 1.18 (hook uses natural 1.0x trimmed before laser flash!)
  const rawRate = 8.0 / Math.max(0.5, scene.durationSec);
  const playbackRate = scene.index === 1 ? 1.0 : Math.max(0.85, Math.min(1.18, rawRate));

  // Scene 01 blindness progression (0 -> 1 from f46..f107, strictly after healthy eye closes calmly at f46)
  const hookBlindP =
    scene.index === 1
      ? interpolate(frame, [46, dur - 1], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: Easing.inOut(Easing.cubic),
        })
      : 0;
  const hookVideoScale =
    scene.index === 1
      ? frame <= 46
        ? interpolate(frame, [0, 46], [1.01, 1.04], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })
        : interpolate(frame, [46, dur - 1], [1.04, 1.12], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) })
      : scale;
  const hookFilter =
    scene.index === 1 && hookBlindP > 0.005
      ? `brightness(${interpolate(hookBlindP, [0, 1], [1.0, 0.42]).toFixed(3)}) saturate(${interpolate(hookBlindP, [0, 1], [1.0, 0.14]).toFixed(3)}) contrast(${interpolate(hookBlindP, [0, 1], [1.0, 1.08]).toFixed(3)}) blur(${interpolate(hookBlindP, [0, 1], [0, 4.5]).toFixed(2)}px)`
      : undefined;

  return (
    <AbsoluteFill style={{ backgroundColor: "#06080D", overflow: "hidden" }}>
      <AbsoluteFill
        style={{
          transform: `translate(${(tx + shake.x).toFixed(2)}px, ${(ty + shake.y).toFixed(2)}px) scale(${hookVideoScale.toFixed(4)})`,
          transformOrigin: scene.index === 1 ? "50% 48%" : origin,
          filter: hookFilter,
        }}
      >
        {scene.mediaType === "video" ? (
          scene.index === 1 && frame > 46 ? (
            <Freeze frame={46}>
              <OffthreadVideo
                src={staticFile(scene.mediaPath)}
                playbackRate={1.0}
                muted
                volume={0}
                style={{ width: "100%", height: "100%", objectFit: "cover" }}
              />
            </Freeze>
          ) : (
            <OffthreadVideo
              src={staticFile(scene.mediaPath)}
              playbackRate={playbackRate}
              muted
              volume={0}
              style={{ width: "100%", height: "100%", objectFit: "cover" }}
            />
          )
        ) : (
          <Img
            src={staticFile(scene.mediaPath)}
            style={{ width: "100%", height: "100%", objectFit: "cover" }}
          />
        )}
      </AbsoluteFill>

      {/* Scene 01 creeping cloudy dark-grey radial blindness vignette (replaces anime laser burst) */}
      {scene.index === 1 && hookBlindP > 0.01 && (
        <AbsoluteFill
          style={{
            background: `radial-gradient(ellipse 68% 42% at 50% 48%, rgba(160, 168, 178, ${(hookBlindP * 0.24).toFixed(3)}) 0%, rgba(12, 16, 22, ${(hookBlindP * 0.62).toFixed(3)}) ${interpolate(hookBlindP, [0, 1], [68, 38]).toFixed(1)}%, rgba(0, 0, 0, ${(hookBlindP * 0.94).toFixed(3)}) 100%)`,
            pointerEvents: "none",
            zIndex: 60,
          }}
        />
      )}

      {/* Bespoke subtle scene motion overlays */}
      {scene.index === 2 && (
        <AbsoluteFill
          style={{
            background: `radial-gradient(circle at 50% 48%, rgba(0,0,0,0) ${interpolate(t, [0, 1], [54, 24]).toFixed(1)}%, rgba(0,0,0,${interpolate(t, [0, 1], [0.22, 0.88]).toFixed(2)}) 100%)`,
            pointerEvents: "none",
            zIndex: 60,
          }}
        />
      )}
      {scene.index === 3 && <VisorGlint />}
      {scene.index === 4 && <RadarBlindSpotOverlay dur={dur} />}
      {scene.index === 5 && (
        <AbsoluteFill
          style={{
            background: `linear-gradient(125deg, transparent ${(interpolate(t, [0, 1], [-40, 110])).toFixed(1)}%, rgba(255,255,255,0.22) ${(interpolate(t, [0, 1], [-22, 128])).toFixed(1)}%, transparent ${(interpolate(t, [0, 1], [-4, 146])).toFixed(1)}%)`,
            pointerEvents: "none",
            zIndex: 60,
          }}
        />
      )}
      {scene.index === 10 && <HexShieldArc />}
      {scene.index === 13 && <EyeAttackFlowArrows />}
      {scene.index === 14 && <IrisGlintFlare />}
      {scene.index === 15 && (
        <AbsoluteFill
          style={{
            boxShadow: `inset 0 0 150px rgba(220, 38, 38, ${(0.18 + 0.24 * Math.abs(Math.sin(frame * 0.24))).toFixed(2)})`,
            pointerEvents: "none",
            zIndex: 60,
          }}
        />
      )}

      {/* 2-frame impact flash ONLY on clips 03, 08, 11 */}
      {flashOp > 0.01 && (
        <AbsoluteFill style={{ backgroundColor: flashColor, opacity: flashOp, pointerEvents: "none", zIndex: 68 }} />
      )}

      {/* Top-center clean HindiHudBadge pills (only on requested beats 01, 03, 08, 10, 11, 13, 14, 15) */}
      {scene.index === 1 && (
        <CleanBadge
          text="एक चोट = दोनों आँखें अंधी?!"
          instantFrame0
          bgColor="rgba(220, 38, 38, 0.95)"
          borderColor="rgba(254, 202, 202, 0.95)"
          glowColor="rgba(220, 38, 38, 0.65)"
          fontSize={52}
          sideInset={36}
          padding="13px 32px"
        />
      )}
      {scene.index === 3 && (
        <CleanBadge
          text="अपना ही बॉडीगार्ड!"
          bgColor="rgba(18, 18, 26, 0.94)"
          borderColor="#F59E0B"
          glowColor="rgba(245, 158, 11, 0.48)"
          color="#FDE68A"
          fontSize={44}
        />
      )}
      {scene.index === 8 && (
        <CleanBadge
          text="लैपटॉप + पानी = खत्म ✕"
          bgColor="rgba(220, 38, 38, 0.95)"
          borderColor="rgba(254, 202, 202, 0.94)"
          glowColor="rgba(220, 38, 38, 0.68)"
          fontSize={44}
        />
      )}
      {scene.index === 10 && (
        <CleanBadge
          text="इम्यून प्रिविलेज ✓"
          bgColor="rgba(6, 16, 28, 0.92)"
          borderColor="#38BDF8"
          glowColor="rgba(56, 189, 248, 0.56)"
          color="#E0F2FE"
          fontSize={44}
        />
      )}
      {scene.index === 11 && (
        <CleanBadge
          text="दीवार टूट गई! ⚠️"
          bgColor="rgba(220, 38, 38, 0.95)"
          borderColor="#FCA5A5"
          glowColor="rgba(220, 38, 38, 0.72)"
          fontSize={44}
        />
      )}
      {scene.index === 13 && (
        <CleanBadge
          text="दूसरी आँख पर हमला!"
          bgColor="rgba(220, 38, 38, 0.95)"
          borderColor="#FCA5A5"
          glowColor="rgba(220, 38, 38, 0.72)"
          fontSize={44}
          pulse
        />
      )}
      {scene.index === 14 && (
        <CleanBadge
          text="सबसे खौफनाक बात?"
          bgColor="rgba(10, 12, 16, 0.94)"
          borderColor="#F8FAFC"
          glowColor="rgba(255, 255, 255, 0.25)"
          fontSize={44}
        />
      )}
      {scene.index === 15 && <TimelineCounterBadge />}
    </AbsoluteFill>
  );
};

/** Safe-zone Devanagari captions (bottom: 22.5%, max-width 84%) */
const SyncedCaptions: React.FC<{ captions: CaptionChunk[]; scenes: SceneItem[] }> = ({ captions }) => {
  const frame = useCurrentFrame();
  const active = [...captions].reverse().find((c) => frame >= c.startFrame && frame <= c.endFrame);
  if (!active) return null;

  const activeColor =
    active.sceneIndex === 10
      ? "#38BDF8"
      : active.sceneIndex === 11 || active.sceneIndex === 13
      ? "#FF4D4F"
      : "#FFD43B";

  // Find latest active word cleanly (avoids dual highlights on 1-frame DP overlaps)
  let currentIdx = -1;
  for (let i = active.words.length - 1; i >= 0; i--) {
    if (frame >= active.words[i].startFrame && frame <= active.words[i].endFrame) {
      currentIdx = i;
      break;
    }
  }

  const rel = frame - active.startFrame;
  const pop = interpolate(rel, [0, 3], [0.95, 1.0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  return (
    <div
      style={{
        position: "absolute",
        bottom: "22.5%",
        left: "8%",
        right: "8%",
        display: "flex",
        flexWrap: "wrap",
        justifyContent: "center",
        alignItems: "center",
        gap: "6px 24px",
        transform: `scale(${pop.toFixed(4)})`,
        pointerEvents: "none",
        zIndex: 82,
      }}
    >
      {active.words.map((w, idx) => {
        const isCurrent = idx === currentIdx;
        return (
          <span
            key={`${active.id}-${idx}`}
            style={{
              display: "inline-block",
              fontFamily: IMMUNE_HINDI_FONT,
              fontWeight: 900,
              fontSize: 58,
              lineHeight: 1.28,
              color: isCurrent ? activeColor : "#FFFFFF",
              margin: isCurrent ? "0 3px" : "0",
              transform: `scale(${isCurrent ? 1.07 : 1.0})`,
              WebkitTextStroke: "9px rgba(6, 8, 12, 0.98)",
              paintOrder: "stroke fill",
              textShadow: isCurrent
                ? `0 6px 18px rgba(0,0,0,0.96), 0 0 20px ${activeColor}66`
                : "0 6px 18px rgba(0,0,0,0.96)",
            }}
          >
            {w.word}
          </span>
        );
      })}
    </div>
  );
};

// Dynamic Foley SFX synced cleanly to exact Whisper word frames
const SFX_CUES = [
  { src: "assets/sfx/sub_boom.wav", from: 237, dur: 24, vol: 0.28 },      // clip_03 "बॉडीगार्ड"
  { src: "assets/sfx/electric-zap.mp3", from: 570, dur: 18, vol: 0.26 },  // clip_08 water hits laptop
  { src: "assets/sfx/glitch_spark.wav", from: 602, dur: 16, vol: 0.22 },  // clip_08 "लैपटॉप"
  { src: "assets/sfx/glass-crack.mp3", from: 952, dur: 22, vol: 0.30 },   // clip_11 wall shatters
  { src: "assets/sfx/glass-crack.mp3", from: 1015, dur: 18, vol: 0.24 },  // clip_11 "टूट"
  { src: "assets/sfx/sub_boom.wav", from: 1294, dur: 26, vol: 0.28 },     // clip_13 "खत्म करने"
  // clip_15 subtle ticking clock through sleeper timeline (f1455..1549)
  ...[0, 10, 20, 30, 40, 50, 60, 70, 80].map((off) => ({
    src: "assets/sfx/tick.wav",
    from: 1455 + off,
    dur: 8,
    vol: off === 36 || off === 40 ? 0.28 : 0.22,
  })),
];

export const ImmunePrivilegeEyes: React.FC = () => {
  const scenes = timelineData.scenes as SceneItem[];
  const captions = timelineData.captions as CaptionChunk[];
  const totalFrames = timelineData.totalFrames;
  const fadeOutStart = totalFrames - 15; // 0.5s clean audio outro fade

  // CRITICAL: HARD 0.60s (18f) COMPLETE BGM SILENCE MUTE at clip_14 start (f1325..1343)
  const silenceStart = 1325;
  const silenceEnd = 1343;

  return (
    <AbsoluteFill style={{ backgroundColor: "#06080D", overflow: "hidden" }}>
      {/* Primary mastered Hindi voiceover (1.0 volume, crystal clear) */}
      <Audio
        src={staticFile(timelineData.audioFile)}
        volume={(f) =>
          interpolate(f, [fadeOutStart, totalFrames], [1.0, 0.0], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          })
        }
      />

      {/* Dark science-thriller BGM bed before clip_14, hard-cut to 0 at f1325 (0.60s complete silence) */}
      <Sequence from={0} durationInFrames={silenceStart} layout="none">
        <Audio
          src={staticFile("assets/bgm/investigative-pulse.mp3")}
          startFrom={45}
          loop
          volume={(f) => {
            const fadeIn = interpolate(f, [0, 8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
            const hardCut = interpolate(f, [silenceStart - 2, silenceStart], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
            return 0.11 * Math.min(fadeIn, hardCut);
          }}
        />
      </Sequence>

      {/* Post-silence tension swell (clip_15 quiet tick bed + clip_16 low ambient swell fading out final 0.5s) */}
      <Sequence from={1550} durationInFrames={totalFrames - 1550} layout="none">
        <Audio
          src={staticFile("assets/bgm/Anno Domini Beats - Sinister.mp3")}
          startFrom={300}
          loop
          volume={(f) => {
            const dur = totalFrames - 1550;
            const iMul = interpolate(f, [0, 18], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
            const oMul = interpolate(f, [Math.max(0, dur - 15), dur], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
            return 0.10 * Math.min(iMul, oMul);
          }}
        />
      </Sequence>

      {/* Synced Foley SFX */}
      {SFX_CUES.map((cue, idx) => (
        <Sequence key={`sfx-${idx}`} from={cue.from} durationInFrames={cue.dur} layout="none">
          <Audio src={staticFile(cue.src)} volume={cue.vol} />
        </Sequence>
      ))}

      {/* 16 Scenes (crisp anime HARD CUTS, zero gap frames, bright Frame 0!) */}
      {scenes.map((scene) => (
        <Sequence key={scene.slug} from={scene.startFrame} durationInFrames={scene.durationFrames} premountFor={10}>
          <SceneRenderer scene={scene} />
        </Sequence>
      ))}

      {/* Soft lower caption legibility gradient ONLY (never darkens Frame 0 upper eyes!) */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 0,
          height: "30%",
          background: "linear-gradient(180deg, rgba(0,0,0,0) 0%, rgba(0,0,0,0.68) 100%)",
          pointerEvents: "none",
          zIndex: 75,
        }}
      />

      <SyncedCaptions captions={captions} scenes={scenes} />
    </AbsoluteFill>
  );
};
