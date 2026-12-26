import React from "react";
import { Audio, Sequence, interpolate, staticFile } from "remotion";
import { getBgmSrc } from "../../engine";
import timelineData from "../../data/leave_people_psycology_timeline.json";

const FPS = timelineData.fps || 30;
const TOTAL_FRAMES = timelineData.totalFrames;
const CLIP06_START = timelineData.scenes[5].startFrame; // "लेकिन असली झटका अब है"
const CLIP08_START = timelineData.scenes[7].startFrame; // "याद रखना"
const CLIP09_START = timelineData.scenes[8].startFrame; // Tension returns into Clip 10
const fSec = (s: number) => Math.max(1, Math.round(s * FPS));

/**
 * Isolated Audio Mix for LeavePeoplePsycologyShort (Sunk Cost Fallacy):
 * - Voiceover (`vo_master.wav`, -14 LUFS) at 1.0 (100%), 0ms leading edge and 0ms EOF cut
 * - BGM ducked ~ -24 dB under voice:
 *     * Clips 01-05: `suspenseMystery` dark moody suspense bed
 *     * Clip 06-07: Bass swell + `darkControlBeat` beat drop on "लेकिन असली झटका अब है"
 *     * Clip 08: Percussion pulled down into `noirMystery` ambient pad on "याद रखना"
 *     * Clips 09-10: `darkControlBeat` returns & swells subtly into EOF hard cut on "ठीक"
 */
export const LeavePeopleAudioTrack: React.FC = () => {
  return (
    <>
      <Audio src={staticFile(timelineData.audioFile)} volume={1.0} />

      {/* Phase 1: Clips 01-05 dark moody suspense beat */}
      <Sequence from={0} durationInFrames={CLIP06_START} layout="none">
        <Audio
          src={getBgmSrc("suspenseMystery")}
          loop
          volume={(f) =>
            interpolate(
              f,
              [Math.max(0, CLIP06_START - fSec(0.2)), CLIP06_START],
              [0.115, 0.04],
              { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
            )
          }
        />
      </Sequence>

      {/* Phase 2: Clips 06-07 bass swell + beat drop */}
      <Sequence from={CLIP06_START} durationInFrames={CLIP08_START - CLIP06_START} layout="none">
        <Audio src={staticFile("sfx/sub_boom.wav")} volume={0.20} />
        <Audio
          src={getBgmSrc("darkControlBeat")}
          loop
          volume={(f) =>
            interpolate(
              f,
              [0, fSec(0.23), fSec(0.63), Math.max(fSec(0.66), CLIP08_START - CLIP06_START - fSec(0.2)), CLIP08_START - CLIP06_START],
              [0.09, 0.145, 0.105, 0.105, 0.03],
              { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
            )
          }
        />
      </Sequence>

      {/* Phase 3: Clip 08 percussion pulled into deep ambient pad */}
      <Sequence from={CLIP08_START} durationInFrames={CLIP09_START - CLIP08_START} layout="none">
        <Audio
          src={getBgmSrc("noirMystery")}
          loop
          volume={(f) =>
            interpolate(
              f,
              [0, fSec(0.2), Math.max(fSec(0.24), CLIP09_START - CLIP08_START - fSec(0.16)), CLIP09_START - CLIP08_START],
              [0.06, 0.125, 0.125, 0.05],
              { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
            )
          }
        />
      </Sequence>

      {/* Phase 4: Clips 09-10 tension returns cleanly through peak EOF cut */}
      <Sequence from={CLIP09_START} durationInFrames={TOTAL_FRAMES - CLIP09_START} layout="none">
        <Audio
          src={getBgmSrc("darkControlBeat")}
          loop
          volume={(f) =>
            interpolate(
              f,
              [0, fSec(0.3), Math.max(fSec(0.34), TOTAL_FRAMES - CLIP09_START - fSec(1.0)), TOTAL_FRAMES - CLIP09_START],
              [0.075, 0.105, 0.12, 0.14],
              { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
            )
          }
        />
      </Sequence>
    </>
  );
};
