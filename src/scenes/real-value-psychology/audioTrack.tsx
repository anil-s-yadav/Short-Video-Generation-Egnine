import React from "react";
import { Audio, Sequence, interpolate, staticFile } from "remotion";
import { getBgmSrc } from "../../engine";
import { RV_AUDIO_SRC, RV_CUES, RV_TOTAL_FRAMES } from "./timeline";

// Switch BGM right when narration pivots into the psychological explanation ("पर ऐसा हुआ क्यों? ...")
const SWITCH_FRAME = RV_CUES.scene5BeatShiftGlobalFrame;

/**
 * Isolated Audio Mix for RealValuePsychologyShort:
 * - Hero VO (-14 LUFS) tightened >0.12s silences, razor-sharp 0ms cut after "कि" back to "किसी को"
 * - Phase 1 (S01-S04): Dark atmospheric mystery (`suspenseMystery`, 0.25 -> quick dip entering S05)
 * - Phase 2 (S05-S11): Driving dark psychological minor beat (`darkControlBeat`, 0.27 straight through loop)
 */
export const RvAudioTrack: React.FC = () => {
  return (
    <>
      <Audio src={staticFile(RV_AUDIO_SRC)} volume={1.0} />

      <Sequence from={0} durationInFrames={SWITCH_FRAME} layout="none">
        <Audio
          src={getBgmSrc("suspenseMystery")}
          loop
          volume={(f) => {
            // Brief subtle duck right before "नतीजा?" (S04 frame 891) for dramatic anticipation + smooth switch before S05
            if (f >= 878 && f <= 896) {
              return interpolate(f, [878, 886, 896], [0.25, 0.08, 0.25], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              });
            }
            return interpolate(
              f,
              [Math.max(0, SWITCH_FRAME - 6), SWITCH_FRAME],
              [0.25, 0.04],
              { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
            );
          }}
        />
      </Sequence>

      <Sequence
        from={SWITCH_FRAME}
        durationInFrames={RV_TOTAL_FRAMES - SWITCH_FRAME}
        layout="none"
      >
        <Audio src={getBgmSrc("darkControlBeat")} loop volume={0.27} />
      </Sequence>
    </>
  );
};
