import React from "react";
import { StorybookScene } from "./shared";

/** Scene 01 (0..204, 205f / 6.83s) */
export const Scene01: React.FC = () => (
  <StorybookScene
    clip="outcome-bias-shepherd/clips/01_hook_wolf_ambush.mp4"
    motion="video"
    transitionIn="none"
    durationFrames={205}
    sfx={[{ file: "sub_boom.wav", from: 0, durationInFrames: 36, volume: 0.18 }, { file: "soft-whoosh.mp3", from: 0, durationInFrames: 24, volume: 0.14 }]}
  />
);
