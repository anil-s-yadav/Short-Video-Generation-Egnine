import React from "react";
import { PSYCH_HINDI_FONT, PSYCH_UI_FONT, ViralThumbnail } from "../../engine";

/**
 * YouTube Home-Screen & Shorts-Shelf safe 9:16 thumbnail (single Hindi headline only).
 */
export const ParkedCarACThumb: React.FC = () => {
  return (
    <ViralThumbnail
      clipSrc="sleep-in-car/clips/01_hook_car_nap.mp4"
      clipStartFrom={18}
      mediaScale={1.04}
      mediaTransformOrigin="center 46%"
      mediaObjectPosition="center center"
      mediaFilter="contrast(1.14) saturate(1.18) brightness(1.04)"
      accentColor="#FF2A2A"
      highlightColor="#FFD700"
      headline="AC में सोना = मौत?"
      headlineAccent="मौत?"
      headlineFontSize={94}
      spotlight={{
        x: 470,
        y: 1105,
        radius: 175,
        color: "#FFD700",
      }}
      arrow={{
        x1: 840,
        y1: 1275,
        cx: 735,
        cy: 1215,
        x2: 650,
        y2: 1162,
        color: "#FF2A2A",
        strokeWidth: 13,
      }}
      displayFont={PSYCH_HINDI_FONT}
      uiFont={PSYCH_UI_FONT}
      topOffsetPx={248}
    />
  );
};
