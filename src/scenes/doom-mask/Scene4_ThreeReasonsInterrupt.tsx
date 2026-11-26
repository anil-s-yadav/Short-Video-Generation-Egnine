import React from "react";
import { Audio, Sequence, staticFile, useCurrentFrame } from "remotion";
import { DynamicCaptions, TimedCaptionPhrase } from "../../components/DynamicCaptions";
import { PaperCanvas } from "../../components/paper/PaperCanvas";
import { getImpactShake } from "../../components/paper/PaperStamp";
import { ConfidentialFolderCutout } from "../../components/paper/PaperSvgs";
import { DOOM_CAPTIONS_CONFIG, DOOM_TOTAL_FRAMES } from "./captionsConfig";

/**
 * Scene 4 (31.27s - 36.25s | 299 frames @ 60fps | globalOffset = 1876)
 * Pattern Interrupt: Confidential Case File Folder snaps open -> giant "03 GENIUS REASONS"
 */
export const Scene4_ThreeReasonsInterrupt: React.FC = () => {
  const frame = useCurrentFrame();
  const openFrame = 165;

  const s1 = getImpactShake(frame, 4, 14);
  const s2 = getImpactShake(frame, openFrame, 18);

  const phrases: TimedCaptionPhrase[] = [
    {
      startFrame: 12,
      endFrame: 165,
      words: [
        { text: "WHY DID MARVEL", startFrame: 12, endFrame: 85 },
        { text: "TAKE THIS", startFrame: 85, endFrame: 120 },
        { text: "HUGE RISK?", highlight: true, color: "crimson", startFrame: 120, endFrame: 165 },
      ],
    },
    {
      startFrame: 165,
      endFrame: 299,
      words: [
        { text: "THERE ARE", startFrame: 165, endFrame: 210 },
        { text: "03 GENIUS", highlight: true, color: "gold", startFrame: 210, endFrame: 260 },
        { text: "REASONS!", highlight: true, color: "gold", startFrame: 260, endFrame: 299 },
      ],
    },
  ];

  return (
    <PaperCanvas
      accentGlow={frame >= openFrame ? "#F59E0B" : "#E11D48"}
      globalFrame={1876 + frame}
      totalFrames={DOOM_TOTAL_FRAMES}
    >
      <Sequence from={0} durationInFrames={72} layout="none">
        <Audio src={staticFile("sfx/door-slam.mp3")} volume={0.8} />
      </Sequence>
      <Sequence from={openFrame} durationInFrames={65} layout="none">
        <Audio src={staticFile("sfx/paper-rip-fast.mp3")} volume={0.85} />
      </Sequence>
      <Sequence from={openFrame + 4} durationInFrames={65} layout="none">
        <Audio src={staticFile("doom-mask/sfx-sub-boom.mp3")} volume={0.8} />
      </Sequence>

      <div
        style={{
          position: "absolute",
          top: 235,
          bottom: 540,
          left: 44,
          right: 164,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          translate: `${s1.x + s2.x}px ${s1.y + s2.y}px`,
          rotate: `${s2.rot}deg`,
          zIndex: 20,
        }}
      >
        <ConfidentialFolderCutout openFrame={openFrame} />
      </div>

      <DynamicCaptions
        phrases={phrases}
        captionsConfig={DOOM_CAPTIONS_CONFIG}
        safeZoneMode="paperShorts"
      />
    </PaperCanvas>
  );
};
