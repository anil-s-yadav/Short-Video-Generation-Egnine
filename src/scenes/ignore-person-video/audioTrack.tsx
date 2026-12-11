import React from "react";
import { Audio, Sequence, interpolate, staticFile } from "remotion";
import { getBgmSrc } from "../../engine";
import {
  IGNORE_PERSON_AUDIO_SRC,
  IGNORE_PERSON_CUES,
  IGNORE_PERSON_TOTAL_FRAMES,
} from "./timeline";

// Switch BGM cleanly right when narration pivots to "तो करें क्या?" (Scene 05, frame 1315)
const SWITCH_FRAME = IGNORE_PERSON_CUES.scene5BeatShiftGlobalFrame;

/**
 * Isolated Audio Mix for IgnorePersonShort:
 * - Hero VO (-14 LUFS) running tightly from Frame 0 to final frame with 0ms tail overhang
 * - Phase 1 Dark Suspense BGM (Scenes 01-04) ducked at clearly audible dark ambience
 * - Phase 2 Dark Control Beat switching cleanly at "तो करें क्या?" -> EOF with zero fade-out for sharp looping
 */
export const IgnoreAudioTrack: React.FC = () => {
  return (
    <>
      <Audio src={staticFile(IGNORE_PERSON_AUDIO_SRC)} volume={1.0} />

      <Sequence from={0} durationInFrames={SWITCH_FRAME} layout="none">
        <Audio
          src={getBgmSrc("suspenseMystery")}
          loop
          volume={(f) =>
            interpolate(
              f,
              [Math.max(0, SWITCH_FRAME - 6), SWITCH_FRAME],
              [0.27, 0.04],
              { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
            )
          }
        />
      </Sequence>

      <Sequence
        from={SWITCH_FRAME}
        durationInFrames={IGNORE_PERSON_TOTAL_FRAMES - SWITCH_FRAME}
        layout="none"
      >
        <Audio src={getBgmSrc("darkControlBeat")} loop volume={0.28} />
      </Sequence>
    </>
  );
};
