import React from "react";
import {
  AbsoluteFill,
  Audio,
  Easing,
  OffthreadVideo,
  Sequence,
  Series,
  getStaticFiles,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { Captions } from "./Captions";
import { MathOverlays } from "./MathOverlays";
import { SecretChecklist } from "./SecretChecklist";
import { CHICKEN_THALI_TOTAL_FRAMES, CUE_FRAMES, SCENE_BEATS, SceneBeat } from "./timeline";

interface SfxCue {
  file: string;
  frame: number;
  volume: number;
  durationInFrames?: number;
}

const SFX_CUES: SfxCue[] = [
  // Scene transition airy whooshes (volume 0.18)
  ...SCENE_BEATS.slice(1).map((scene) => ({
    file: "sfx/whoosh.wav",
    frame: Math.max(0, scene.start - 2),
    volume: 0.18,
    durationInFrames: 12,
  })),
  // Mechanical padlock unlock pops on Cards 1, 2, 3 (volume 0.25)
  { file: "sfx/unlock.wav", frame: CUE_FRAMES.secret1UnlockFrame, volume: 0.25, durationInFrames: 12 },
  { file: "sfx/unlock.wav", frame: CUE_FRAMES.secret2UnlockFrame, volume: 0.25, durationInFrames: 12 },
  { file: "sfx/unlock.wav", frame: CUE_FRAMES.secret3UnlockFrame, volume: 0.25, durationInFrames: 12 },
  // Tight low stamp thud on ₹380 red slash & FIXED 🔒 (volume 0.22)
  { file: "sfx/stamp.wav", frame: CUE_FRAMES.price180Frame, volume: 0.22, durationInFrames: 12 },
  { file: "sfx/stamp.wav", frame: CUE_FRAMES.fixedStampFrame, volume: 0.22, durationInFrames: 12 },
  // Clean bright coin/success chime on +₹19 & ₹80 (volume 0.25)
  { file: "sfx/chime.wav", frame: CUE_FRAMES.receipt19Frame, volume: 0.25, durationInFrames: 20 },
  { file: "sfx/chime.wav", frame: CUE_FRAMES.profit80Frame, volume: 0.25, durationInFrames: 20 },
];

const SceneClipLayer: React.FC<{ scene: SceneBeat; isFirst: boolean }> = ({ scene, isFirst }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  // Subtle continuous zoom (1.0 -> 1.04) across the beat so frames stay alive
  const continuousZoom = interpolate(frame, [0, Math.max(1, durationInFrames - 1)], [1.0, 1.04], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Crisp 4-frame zoom-punch transition at scene entry (zero slow fades to black)
  const punchScale =
    !isFirst && frame < 4
      ? interpolate(frame, [0, 4], [1.075, 1.0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: Easing.out(Easing.cubic),
        })
      : 1.0;

  return (
    <AbsoluteFill style={{ overflow: "hidden", backgroundColor: "#04080E" }}>
      <div
        style={{
          width: "100%",
          height: "100%",
          transform: `scale(${(continuousZoom * punchScale).toFixed(5)})`,
          transformOrigin: "center center",
        }}
      >
        <OffthreadVideo
          src={staticFile(scene.clip)}
          muted
          trimBefore={scene.trimBefore}
          playbackRate={scene.playbackRate}
          style={{
            width: 1080,
            height: 1920,
            objectFit: "cover",
          }}
        />
      </div>

      {/* Subtle top/bottom gradient scrim preserving bright central food & owner framing */}
      <AbsoluteFill
        style={{
          background:
            "linear-gradient(to bottom, rgba(4, 8, 16, 0.44) 0%, rgba(4, 8, 16, 0.14) 26%, rgba(4, 8, 16, 0) 48%, rgba(4, 8, 16, 0.25) 78%, rgba(4, 8, 16, 0.45) 100%)",
          pointerEvents: "none",
        }}
      />
    </AbsoluteFill>
  );
};

/**
 * MainVideo — 180RS Chicken Thali 9:16 Vertical YouTube Short (1080x1920, 30fps).
 * Audio-first synced to untouched public/180rs-chicken-thali/voiceover.wav.
 */
export const MainVideo: React.FC = () => {
  const staticFiles = getStaticFiles();
  const hasFile = (relPath: string): boolean =>
    staticFiles.some((f) => f.name === relPath);

  // Optional BGM: custom episode bgm.mp3 if present, else shared investigative bed if present; never throws
  const bgmFile = hasFile("180rs-chicken-thali/bgm.mp3")
    ? "180rs-chicken-thali/bgm.mp3"
    : hasFile("bgm/investigative-pulse.mp3")
    ? "bgm/investigative-pulse.mp3"
    : null;

  return (
    <AbsoluteFill style={{ backgroundColor: "#04080E", overflow: "hidden" }}>
      {/* Master Hero Voiceover (never stretched, sped up, or trimmed) */}
      {hasFile("180rs-chicken-thali/voiceover.wav") && (
        <Audio src={staticFile("180rs-chicken-thali/voiceover.wav")} volume={1.0} />
      )}

      {/* Optional Ducked BGM (0.08 max volume with smooth fade-in) */}
      {bgmFile && (
        <Audio
          src={staticFile(bgmFile)}
          loop
          volume={(f) =>
            interpolate(f, [0, 18], [0.005, 0.08], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            })
          }
        />
      )}

      {/* Procedural WAV SFX Layer */}
      {SFX_CUES.map((cue, idx) => {
        if (!hasFile(cue.file)) return null;
        if (cue.frame < 0 || cue.frame >= CHICKEN_THALI_TOTAL_FRAMES) return null;
        const maxDur = Math.max(1, CHICKEN_THALI_TOTAL_FRAMES - cue.frame);
        const dur = Math.min(maxDur, cue.durationInFrames ?? 18);

        return (
          <Sequence key={`${cue.file}-${idx}`} from={cue.frame} durationInFrames={dur} layout="none">
            <Audio src={staticFile(cue.file)} volume={cue.volume} />
          </Sequence>
        );
      })}

      {/* 8 Audio-Synced Muted Video Clips */}
      <Series>
        {SCENE_BEATS.map((scene, idx) => (
          <Series.Sequence key={scene.id} durationInFrames={scene.duration}>
            <SceneClipLayer scene={scene} isFirst={idx === 0} />
          </Series.Sequence>
        ))}
      </Series>

      {/* Persistent 3-Secret Tracker (Scenes 2–7) */}
      <SecretChecklist />

      {/* Scene-by-Scene Foreground & Math Overlays */}
      <MathOverlays />

      {/* Dynamic Hindi Captions (bottom: 430px safe zone) */}
      <Captions />
    </AbsoluteFill>
  );
};
