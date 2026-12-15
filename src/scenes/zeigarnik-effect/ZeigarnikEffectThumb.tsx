import React from "react";
import { PSYCH_HINDI_FONT, PSYCH_UI_FONT, ViralThumbnail } from "../../engine";

/**
 * YouTube Home-Screen & Shorts-Shelf safe 9:16 thumbnail (feedSafe=true).
 * Uses the glowing wireframe head with sparking golden missing puzzle gap (Clip 01):
 * - Zero rounded top pill, zero bottom text behind YouTube's white title
 * - Crisp 4-word Hindi curiosity headline below YouTube's top crop & New/... chrome
 * - Dashed target reticle + red CTR arrow locked directly on the sparking puzzle gap
 */
export const ZeigarnikEffectThumb: React.FC = () => {
  return (
    <ViralThumbnail
      clipSrc="zeigarnik-effect/clips/01_hook_missing_piece.mp4"
      clipStartFrom={0}
      mediaScale={1.0}
      mediaTransformOrigin="center 40%"
      mediaObjectPosition="center center"
      mediaFilter="contrast(1.22) saturate(1.26) brightness(1.06)"
      accentColor="#FF2A2A"
      highlightColor="#FFD700"
      headline="अधूरी बात का राज़!"
      headlineAccent="अधूरी बात"
      headlineFontSize={90}
      stampText="🧠 NEVER FORGOTTEN"
      spotlight={{
        x: 675,
        y: 735,
        radius: 115,
        color: "#FFD700",
        label: "OPEN LOOP!",
      }}
      arrow={{
        x1: 895,
        y1: 1140,
        cx: 825,
        cy: 970,
        x2: 758,
        y2: 828,
        color: "#FF2A2A",
        strokeWidth: 14,
      }}
      displayFont={PSYCH_HINDI_FONT}
      uiFont={PSYCH_UI_FONT}
      topOffsetPx={236}
    />
  );
};
