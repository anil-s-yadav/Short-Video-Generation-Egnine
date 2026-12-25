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
      mediaFilter="brightness(1.42) contrast(1.26) saturate(1.75)"
      scrimOpacity={0.38}
      accentColor="#FF2D20"
      highlightColor="#FFE135"
      headline="AC में सोना = मौत?"
      headlineAccent="मौत?"
      headlineFontSize={94}
      spotlight={{
        x: 470,
        y: 1105,
        radius: 175,
        color: "#FFE135",
      }}
      arrow={{
        x1: 840,
        y1: 1275,
        cx: 735,
        cy: 1215,
        x2: 650,
        y2: 1162,
        color: "#FF2D20",
        strokeWidth: 14,
      }}
      displayFont={PSYCH_HINDI_FONT}
      uiFont={PSYCH_UI_FONT}
      topOffsetPx={248}
    />
  );
};
