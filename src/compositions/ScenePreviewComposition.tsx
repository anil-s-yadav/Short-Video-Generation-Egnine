import React from "react";
import {
  AbsoluteFill,
  Audio,
  Sequence,
  staticFile,
  type CalculateMetadataFunction,
} from "remotion";
import { DIORAMA_REGISTRIES } from "../scenes/dioramaRegistry";
import { courierFont, montserratFont } from "../components/paper/fonts";

export interface ScenePreviewSfxCue {
  /** Global timeline timestamp in seconds (from `timeline.json`) */
  atSec: number;
  /** Filename inside `public/assets/sfx/` or `public/sfx/`, or full `public/`-relative path */
  file: string;
  /** Volume (0.14-0.22 recommended for diegetic foley) */
  volume?: number;
}

export type ScenePreviewProps = {
  videoName: string;
  sceneId: string;
  fps?: number;
  sceneLabel?: string;
  startFrame?: number;
  endFrame?: number;
  spokenText?: string;
  voiceFile?: string;
  bgmAct?: 1 | 2 | 3;
  bgmFile?: string;
  bgmOffsetSec?: number;
  bgmVolume?: number;
  sfxCues?: ScenePreviewSfxCue[];
};

interface SceneStatusRecord {
  id: string;
  label?: string;
  startFrame: number;
  endFrame: number;
}

interface SceneStatusFile {
  videoName: string;
  scenes: SceneStatusRecord[];
}

const DEFAULT_FALLBACK_FRAMES = 90;

const resolveSfxPath = (file: string): string => {
  if (file.includes("/")) return file;
  return `assets/sfx/${file}`;
};

export const calculateScenePreviewMetadata: CalculateMetadataFunction<
  ScenePreviewProps
> = async ({ props }) => {
  const fps = props.fps && props.fps > 0 ? props.fps : 30;
  let startFrame = props.startFrame;
  let endFrame = props.endFrame;
  let sceneLabel = props.sceneLabel;

  // When opened directly in Remotion Studio without explicit frame bounds, load scene_status.json
  if (
    (startFrame === undefined || endFrame === undefined) &&
    props.videoName &&
    props.videoName !== "placeholder"
  ) {
    try {
      const resp = await fetch(staticFile(`${props.videoName}/scene_status.json`));
      if (resp.ok) {
        const data = (await resp.json()) as SceneStatusFile;
        const found = data.scenes?.find((s) => s.id === props.sceneId);
        if (found) {
          startFrame = found.startFrame;
          endFrame = found.endFrame;
          sceneLabel = sceneLabel ?? found.label;
        }
      }
    } catch {
      // Fall back cleanly to placeholder duration so error frame remains inspectable
    }
  }

  const safeStart = startFrame ?? 0;
  const safeEnd =
    endFrame !== undefined && endFrame > safeStart
      ? endFrame
      : safeStart + DEFAULT_FALLBACK_FRAMES;
  const durationInFrames = Math.max(1, safeEnd - safeStart);

  return {
    durationInFrames,
    fps,
    props: {
      ...props,
      fps,
      sceneLabel,
      startFrame: safeStart,
      endFrame: safeEnd,
    },
  };
};

const PreviewErrorCard: React.FC<{
  title: string;
  videoName: string;
  sceneId: string;
  detail: string;
}> = ({ title, videoName, sceneId, detail }) => (
  <AbsoluteFill
    style={{
      backgroundColor: "#0D1117",
      color: "#F8FAFC",
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      padding: 80,
      textAlign: "center",
      gap: 24,
    }}
  >
    <div
      style={{
        padding: "10px 26px",
        borderRadius: 999,
        backgroundColor: "rgba(239, 68, 68, 0.18)",
        border: "2.5px solid #EF4444",
        color: "#FCA5A5",
        fontFamily: `${montserratFont}, sans-serif`,
        fontWeight: 900,
        fontSize: 28,
        letterSpacing: "0.12em",
        textTransform: "uppercase",
      }}
    >
      ScenePreview Guard
    </div>
    <div
      style={{
        fontFamily: `${montserratFont}, sans-serif`,
        fontWeight: 900,
        fontSize: 54,
        lineHeight: 1.15,
        color: "#FFFFFF",
      }}
    >
      {title}
    </div>
    <div
      style={{
        fontFamily: `${courierFont}, monospace`,
        fontWeight: 700,
        fontSize: 30,
        color: "#FACC15",
      }}
    >
      {videoName} / {sceneId}
    </div>
    <div
      style={{
        maxWidth: 820,
        fontFamily: `${montserratFont}, sans-serif`,
        fontWeight: 700,
        fontSize: 28,
        lineHeight: 1.4,
        color: "#CBD5E1",
      }}
    >
      {detail}
    </div>
  </AbsoluteFill>
);

/**
 * ScenePreviewComposition — Standalone single-scene preview harness registered in
 * `src/Root.tsx` as `ScenePreview`. Renders strictly `[startFrame, endFrame)` with
 * exact sliced `voice_tight.wav`, matching BGM act, and scene-relative SFX cues.
 */
export const ScenePreviewComposition: React.FC<ScenePreviewProps> = ({
  videoName,
  sceneId,
  fps = 30,
  startFrame = 0,
  endFrame = DEFAULT_FALLBACK_FRAMES,
  voiceFile,
  bgmAct,
  bgmFile,
  bgmOffsetSec,
  bgmVolume,
  sfxCues = [],
}) => {
  const registry = DIORAMA_REGISTRIES[videoName];
  if (!registry) {
    return (
      <PreviewErrorCard
        title="Video Registry Not Found"
        videoName={videoName}
        sceneId={sceneId}
        detail={`Create src/scenes/${videoName}/registry.ts and register it inside src/scenes/dioramaRegistry.ts before running render_scene_preview.mjs.`}
      />
    );
  }

  const SceneComponent = registry.scenes[sceneId];
  if (!SceneComponent) {
    return (
      <PreviewErrorCard
        title="Scene Not Registered Yet"
        videoName={videoName}
        sceneId={sceneId}
        detail={`Build this scene inside src/scenes/${videoName}/ and export "${sceneId}" in src/scenes/${videoName}/registry.ts.`}
      />
    );
  }

  const sceneDuration = Math.max(1, endFrame - startFrame);
  const resolvedVoice =
    voiceFile ?? registry.voiceFile ?? `${videoName}/voice_tight.wav`;
  const resolvedBgm =
    bgmFile ?? (bgmAct ? registry.bgmFiles?.[bgmAct] : undefined);
  const resolvedBgmOffsetSec =
    bgmOffsetSec ?? (bgmAct ? registry.bgmOffsetsSec?.[bgmAct] ?? 0 : 0);
  const resolvedBgmVolume = bgmVolume ?? registry.bgmVolume ?? 0.11;
  const bgmStartFrom = Math.max(
    0,
    Math.round(resolvedBgmOffsetSec * fps) + startFrame
  );

  return (
    <AbsoluteFill style={{ backgroundColor: "#06070A", overflow: "hidden" }}>
      {/* Exact sliced voiceover segment [startFrame, endFrame) */}
      <Audio
        src={staticFile(resolvedVoice)}
        startFrom={startFrame}
        endAt={endFrame}
        volume={1.0}
      />

      {/* Matching BGM act bed (optional when BGM MP3 exists) */}
      {resolvedBgm && (
        <Audio
          src={staticFile(resolvedBgm)}
          startFrom={bgmStartFrom}
          loop
          volume={resolvedBgmVolume}
        />
      )}

      {/* Scene-relative diegetic foley SFX cues */}
      {sfxCues.map((cue, idx) => {
        const globalFrame = Math.round(cue.atSec * fps);
        const localFrom = globalFrame - startFrame;
        if (localFrom >= sceneDuration) return null;
        const sfxSrc = resolveSfxPath(cue.file);
        if (localFrom < 0) {
          return (
            <Sequence
              key={`${cue.file}-${idx}`}
              from={0}
              durationInFrames={sceneDuration}
              layout="none"
            >
              <Audio
                src={staticFile(sfxSrc)}
                startFrom={-localFrom}
                volume={cue.volume ?? 0.18}
              />
            </Sequence>
          );
        }
        return (
          <Sequence
            key={`${cue.file}-${idx}`}
            from={localFrom}
            durationInFrames={Math.max(1, sceneDuration - localFrom)}
            layout="none"
          >
            <Audio src={staticFile(sfxSrc)} volume={cue.volume ?? 0.18} />
          </Sequence>
        );
      })}

      {/* Isolated scene visual component */}
      <SceneComponent />
    </AbsoluteFill>
  );
};
