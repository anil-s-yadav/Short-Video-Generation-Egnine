import React from "react";
import { AbsoluteFill, Sequence } from "remotion";
import { RvAudioTrack } from "./audioTrack";
import { RvCaptions } from "./RvCaptions";
import { Scene01_HookReversePull } from "./Scene01_HookReversePull";
import { Scene02_FranklinRivalHate } from "./Scene02_FranklinRivalHate";
import { Scene03_FranklinRareBook } from "./Scene03_FranklinRareBook";
import { Scene04_EnemyToLoyalFriend } from "./Scene04_EnemyToLoyalFriend";
import { Scene05_CognitiveDissonanceClash } from "./Scene05_CognitiveDissonanceClash";
import { Scene06_MindAskingWhy } from "./Scene06_MindAskingWhy";
import { Scene07_BrainRewiresSpecial } from "./Scene07_BrainRewiresSpecial";
import { Scene08_IgnoredHelperFriend } from "./Scene08_IgnoredHelperFriend";
import { Scene09_BigFavorFailTrap } from "./Scene09_BigFavorFailTrap";
import { Scene10_SmallAdviceKey } from "./Scene10_SmallAdviceKey";
import { Scene11_GaveTooMuchLoop } from "./Scene11_GaveTooMuchLoop";
import { RV_CAPTIONS, RV_SCENES } from "./timeline";

const SCENE_COMPONENTS: React.FC[] = [
  Scene01_HookReversePull,
  Scene02_FranklinRivalHate,
  Scene03_FranklinRareBook,
  Scene04_EnemyToLoyalFriend,
  Scene05_CognitiveDissonanceClash,
  Scene06_MindAskingWhy,
  Scene07_BrainRewiresSpecial,
  Scene08_IgnoredHelperFriend,
  Scene09_BigFavorFailTrap,
  Scene10_SmallAdviceKey,
  Scene11_GaveTooMuchLoop,
];

/**
 * RealValuePsychologyShort — High-Retention 9:16 Dark Psychology YouTube Short (1080x1920, 60fps).
 * - Hard cuts only (zero crossfades) aligned word-for-word to 0.12s-trimmed Hindi narration.
 * - Dynamic suspense -> dark control beat BGM shift at Scene 05 ("पर ऐसा हुआ क्यों?").
 * - Instant 0ms end loop: "और मत भूलना कि" cuts directly back into Frame 0 "किसी को अपने क़रीब लाने का रास्ता...".
 */
export const RealValuePsychologyShort: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: "#040508", overflow: "hidden" }}>
      <RvAudioTrack />

      {RV_SCENES.map((scene, idx) => {
        const SceneComp = SCENE_COMPONENTS[idx];
        return (
          <Sequence
            key={scene.id}
            from={scene.startFrame}
            durationInFrames={scene.durationFrames}
            premountFor={12}
          >
            <SceneComp />
          </Sequence>
        );
      })}

      {/* Unified subtle ~24% outer cinematic dark vignette */}
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(circle at 50% 44%, rgba(0, 0, 0, 0) 48%, rgba(4, 5, 8, 0.24) 76%, rgba(4, 5, 8, 0.50) 100%)",
          pointerEvents: "none",
          zIndex: 60,
        }}
      />

      {/* Safe-zone kinetic Devanagari captions */}
      <RvCaptions captions={RV_CAPTIONS} />
    </AbsoluteFill>
  );
};
