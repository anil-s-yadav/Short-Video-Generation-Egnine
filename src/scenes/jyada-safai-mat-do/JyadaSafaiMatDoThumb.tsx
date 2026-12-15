import React from "react";
import { PSYCH_HINDI_FONT, PSYCH_UI_FONT, ViralThumbnail } from "../../engine";

/**
 * YouTube Home-Screen & Shorts-Shelf safe 9:16 thumbnail (single Hindi headline only).
 * Highlights the crimson over-explaining energy threads surging from the wireframe speaker
 * toward the calm golden listener cleanly below YouTube's top crop & above the bottom title band.
 */
export const JyadaSafaiMatDoThumb: React.FC = () => {
  return (
    <ViralThumbnail
      clipSrc="jyada-safai-mat-do/clips/01_hook_red_threads.mp4"
      clipStartFrom={0}
      mediaScale={1.0}
      mediaTransformOrigin="center 46%"
      mediaObjectPosition="center center"
      mediaFilter="contrast(1.18) saturate(1.26) brightness(1.06)"
      accentColor="#FF2A2A"
      highlightColor="#FFD700"
      headline="ज़्यादा सफ़ाई मत दो!"
      headlineAccent="मत दो!"
      headlineFontSize={90}
      spotlight={{
        x: 405,
        y: 675,
        radius: 112,
        color: "#FFD700",
      }}
      arrow={{
        x1: 635,
        y1: 1120,
        cx: 545,
        cy: 905,
        x2: 465,
        y2: 762,
        color: "#FF2A2A",
        strokeWidth: 14,
      }}
      displayFont={PSYCH_HINDI_FONT}
      uiFont={PSYCH_UI_FONT}
      topOffsetPx={248}
    />
  );
};
