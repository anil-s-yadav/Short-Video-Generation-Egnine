import React from "react";
import { Audio, Sequence, staticFile } from "remotion";
import { getBgmSrc } from "../../engine";
import { IgnoreCaptions } from "./IgnoreCaptions";
import { Scene01_HookIgnoreTest } from "./Scene01_HookIgnoreTest";
import { Scene02_CorridorPressure } from "./Scene02_CorridorPressure";
import { Scene03_FranticTexting } from "./Scene03_FranticTexting";
import { Scene04_RemoteControl } from "./Scene04_RemoteControl";
import { Scene05_AngerBlockTrap } from "./Scene05_AngerBlockTrap";
import { Scene06_CalmPhoneFacedown } from "./Scene06_CalmPhoneFacedown";
import { Scene07_WalkingAwayCalm } from "./Scene07_WalkingAwayCalm";
import { Scene08_RoleReversal } from "./Scene08_RoleReversal";
import { Scene09_ChessGameFlip } from "./Scene09_ChessGameFlip";
import {
  IGNORE_PERSON_AUDIO_SRC,
  IGNORE_PERSON_CAPTIONS,
  IGNORE_PERSON_CUES,
  IGNORE_PERSON_SCENES,
  IGNORE_PERSON_TOTAL_FRAMES,
} from "./timeline";

const SCENE_COMPONENTS: React.FC[] = [
  Scene01_HookIgnoreTest,
  Scene02_CorridorPressure,
  Scene03_FranticTexting,
  Scene04_RemoteControl,
  Scene05_AngerBlockTrap,
  Scene06_CalmPhoneFacedown,
  Scene07_WalkingAwayCalm,
  Scene08_RoleReversal,
  Scene09_ChessGameFlip,
];

const BEAT_SHIFT_FRAME = IGNORE_PERSON_CUES.scene6BeatShiftGlobalFrame;

/**
 * IgnorePersonShort — 9:16 1080x1920 @ 60fps
 * High-retention dark-psychology Short with hard cuts, 0ms loop lock, BGM shift at Clip 06,
 * 24% full-timeline dark vignette, 2.5s instant 110% punch-ins, 3 2D overlays, & kinetic Devanagari captions.
 */
export const IgnorePersonShort: React.FC = () => {
  return (
    <div
      style={{
        width: 1080,
        height: 1920,
        backgroundColor: "#040508",
        position: "relative",
        overflow: "hidden",
      }}
    >
      {/* Hero Voiceover normalized to -14 LUFS, 0ms lead/tail */}
      <Audio src={staticFile(IGNORE_PERSON_AUDIO_SRC)} volume={1.0} />

      {/* Phase 1 Dark Suspense BGM (Scenes 01-05), ducked softly beneath narration */}
      <Sequence from={0} durationInFrames={BEAT_SHIFT_FRAME} layout="none">
        <Audio src={getBgmSrc("suspenseMystery")} loop volume={0.10} />
      </Sequence>

      {/* Phase 2 Deeper Steady Beat Drop right on "बस एक काम करो" (Scene 06 -> End, zero fade-out for crisp loop) */}
      <Sequence
        from={BEAT_SHIFT_FRAME}
        durationInFrames={IGNORE_PERSON_TOTAL_FRAMES - BEAT_SHIFT_FRAME}
        layout="none"
      >
        <Audio src={getBgmSrc("darkControlBeat")} loop volume={0.125} />
      </Sequence>

      {/* 9 Hard-Cut Scenes with premountFor={12} for 60fps readiness */}
      {IGNORE_PERSON_SCENES.map((scene, idx) => {
        const Comp = SCENE_COMPONENTS[idx];
        return (
          <Sequence
            key={scene.id}
            from={scene.startFrame}
            durationInFrames={scene.durationFrames}
            premountFor={12}
          >
            <Comp />
          </Sequence>
        );
      })}

      {/* Unified Light Dark Vignette (24%) across full timeline */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          pointerEvents: "none",
          zIndex: 72,
          background:
            "radial-gradient(ellipse at 50% 48%, rgba(0, 0, 0, 0) 48%, rgba(0, 0, 0, 0.24) 100%)",
        }}
      />

      {/* Kinetic Devanagari Captions centered at Y=66% */}
      <IgnoreCaptions captions={IGNORE_PERSON_CAPTIONS} />
    </div>
  );
};
