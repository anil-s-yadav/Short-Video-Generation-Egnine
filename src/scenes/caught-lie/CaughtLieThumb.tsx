import React from "react";
import { PSYCH_HINDI_FONT, PSYCH_UI_FONT, ViralThumbnail } from "../../engine";

/**
 * YouTube Home-Screen & Shorts-Shelf safe 9:16 thumbnail (feedSafe=true).
 * Uses the glowing neon skull with piercing red heartbeat eyes (Clip 01):
 * - Zero rounded top pill, zero bottom text behind YouTube's white title
 * - Crisp 3-word Hindi headline below YouTube's top crop & New/... chrome (topOffsetPx=248)
 * - Dashed target reticle + red CTR arrow centered cleanly on the glowing right eye
 */
export const CaughtLieThumb: React.FC = () => {
  return (
    <ViralThumbnail
      clipSrc="caught-lie/clips/01_hook_dont_check_eyes.mp4"
      clipStartFrom={1}
      mediaScale={1.04}
      mediaTransformOrigin="center 46%"
      mediaObjectPosition="center center"
      mediaFilter="contrast(1.22) saturate(1.28) brightness(1.06)"
      accentColor="#FF2A2A"
      highlightColor="#FFD700"
      headline="झूठ कैसे पकड़ें?"
      headlineAccent="पकड़ें?"
      headlineFontSize={96}
      stampText="👁️ आँखें मत देखो!"
      spotlight={{
        x: 710,
        y: 925,
        radius: 120,
        color: "#FFD700",
        label: "TRAP!",
      }}
      arrow={{
        x1: 930,
        y1: 1280,
        cx: 855,
        cy: 1135,
        x2: 795,
        y2: 1005,
        color: "#FF2A2A",
        strokeWidth: 14,
      }}
      displayFont={PSYCH_HINDI_FONT}
      uiFont={PSYCH_UI_FONT}
      topOffsetPx={248}
    />
  );
};
