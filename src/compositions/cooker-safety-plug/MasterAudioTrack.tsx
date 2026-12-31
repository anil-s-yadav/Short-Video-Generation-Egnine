import React from "react";
import { Audio, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import timelineData from "../../data/cooker_safety_plug_timeline_bridge";

const FPS = 30;
const XF = 24; // 0.8s smooth crossfade @ 30fps

interface BgmActSegmentProps {
  src: string;
  startOffsetSec: number;
  baseVolume: number;
  fadeInFrames: number;
  fadeOutFrames: number;
  durationFrames: number;
}

const BgmActSegment: React.FC<BgmActSegmentProps> = ({
  src,
  startOffsetSec,
  baseVolume,
  fadeInFrames,
  fadeOutFrames,
  durationFrames,
}) => {
  const frame = useCurrentFrame();
  const fadeIn =
    fadeInFrames > 0
      ? interpolate(frame, [0, fadeInFrames], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : 1;
  const fadeOut =
    fadeOutFrames > 0
      ? interpolate(
          frame,
          [Math.max(0, durationFrames - fadeOutFrames), durationFrames],
          [1, 0],
          { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
        )
      : 1;
  return (
    <Audio
      src={staticFile(src)}
      startFrom={Math.round(startOffsetSec * FPS)}
      loop
      volume={baseVolume * fadeIn * fadeOut}
    />
  );
};

/**
 * MasterAudioTrack — Law 9 compliant mix:
 *  - voice_tight.wav at 1.0 (hero)
 *  - 3-Act real MP3 BGM crossfades (0.11-0.12, 0.8s overlap)
 *  - Frame-accurate diegetic foley SFX from timeline.json (0.14-0.20)
 */
export const MasterAudioTrack: React.FC = () => {
  const totalFrames = timelineData.totalFrames;
  const act1End = 1452; // 48.39s
  const act2End = 1855; // 61.84s
  const halfXf = Math.floor(XF / 2);

  return (
    <>
      {/* Hero tightened narration */}
      <Audio src={staticFile(timelineData.voiceFile)} volume={1.0} />

      {/* Act 1: Curiosity / Pulse (0.00s -> 48.39s + 0.4s crossfade tail) */}
      <Sequence from={0} durationInFrames={act1End + halfXf} layout="none">
        <BgmActSegment
          src="bgm/investigative-pulse.mp3"
          startOffsetSec={2.0}
          baseVolume={0.11}
          fadeInFrames={6}
          fadeOutFrames={XF}
          durationFrames={act1End + halfXf}
        />
      </Sequence>

      {/* Act 2: Suspense / Fake Plug Danger (48.39s -> 61.84s, 0.8s crossfade IN & OUT) */}
      <Sequence
        from={act1End - halfXf}
        durationInFrames={act2End - act1End + XF}
        layout="none"
      >
        <BgmActSegment
          src="bgm/suspense-mystery.mp3"
          startOffsetSec={0.5}
          baseVolume={0.12}
          fadeInFrames={XF}
          fadeOutFrames={XF}
          durationFrames={act2End - act1End + XF}
        />
      </Sequence>

      {/* Act 3: Warm Hopeful Relief (61.84s -> 92.02s) */}
      <Sequence
        from={act2End - halfXf}
        durationInFrames={totalFrames - (act2End - halfXf)}
        layout="none"
      >
        <BgmActSegment
          src="bgm/Reroqui - Suing.mp3"
          startOffsetSec={0.0}
          baseVolume={0.11}
          fadeInFrames={XF}
          fadeOutFrames={12}
          durationFrames={totalFrames - (act2End - halfXf)}
        />
      </Sequence>

      {/* Diegetic foley SFX cues synced directly from timeline.json */}
      {timelineData.sfxCues.map((cue, idx) => {
        const from = Math.max(0, Math.round(cue.atSec * FPS));
        if (from >= totalFrames) return null;
        return (
          <Sequence
            key={`${cue.file}-${from}-${idx}`}
            from={from}
            durationInFrames={Math.max(1, totalFrames - from)}
            layout="none"
          >
            <Audio src={staticFile(cue.file)} volume={cue.volume} />
          </Sequence>
        );
      })}
    </>
  );
};
