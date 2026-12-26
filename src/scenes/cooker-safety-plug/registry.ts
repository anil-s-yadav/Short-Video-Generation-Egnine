import type { DioramaVideoRegistry } from "../dioramaRegistry";
import { Hook } from "./Hook";
import { Scene01 } from "./Scene01";
import { Scene02 } from "./Scene02";
import { Scene03 } from "./Scene03";
import { Scene04 } from "./Scene04";
import { Scene05 } from "./Scene05";
import { Scene06 } from "./Scene06";
import { Scene07 } from "./Scene07";
import { Scene08 } from "./Scene08";
import { Scene09 } from "./Scene09";
import { Scene10 } from "./Scene10";
import { Outro } from "./Outro";

/**
 * Full 12-scene registry for `cooker-safety-plug`.
 * Built for individual per-scene MP4 preview review prior to final render confirmation.
 */
export const cookerSafetyPlugRegistry: DioramaVideoRegistry = {
  scenes: {
    "00_hook": Hook,
    "01_scene": Scene01,
    "02_scene": Scene02,
    "03_scene": Scene03,
    "04_scene": Scene04,
    "05_scene": Scene05,
    "06_scene": Scene06,
    "07_scene": Scene07,
    "08_scene": Scene08,
    "09_scene": Scene09,
    "10_scene": Scene10,
    "99_outro": Outro,
  },
  voiceFile: "cooker-safety-plug/voice_tight.wav",
  bgmFiles: {
    1: "bgm/investigative-pulse.mp3",
    2: "bgm/suspense-mystery.mp3",
    3: "bgm/Reroqui - Suing.mp3",
  },
  bgmOffsetsSec: {
    1: 2.0,
    2: 0.5,
    3: 0.0,
  },
  bgmVolume: 0.11,
};
