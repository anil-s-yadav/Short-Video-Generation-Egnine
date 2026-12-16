import React from "react";
import { PSYCH_HINDI_FONT, PSYCH_UI_FONT, ViralThumbnail } from "../../engine";

/**
 * YouTube Home-Screen & Shorts-Shelf safe 9:16 thumbnail (single Hindi headline only).
 * Highlights the glowing red truth/secret burst drawn across the table by calm golden silence,
 * positioned strictly below YouTube's top crop & above the bottom white mobile title bar.
 */
export const StrategicSilenceThumb: React.FC = () => {
  return (
    <ViralThumbnail
      clipSrc="strategic-silence/clips/01_confession_table.mp4"
      clipStartFrom={0}
      mediaScale={1.0}
      mediaTransformOrigin="center 46%"
      mediaObjectPosition="center center"
      mediaFilter="contrast(1.18) saturate(1.24) brightness(1.04)"
      accentColor="#FF2A2A"
      highlightColor="#FFD700"
      headline="चुप रहो, राज़ उगलवाओ!"
      headlineAccent="राज़ उगलवाओ!"
      headlineFontSize={88}
      spotlight={{
        x: 395,
        y: 895,
        radius: 110,
        color: "#FFD700",
      }}
      arrow={{
        x1: 685,
        y1: 1215,
        cx: 565,
        cy: 1055,
        x2: 470,
        y2: 945,
        color: "#FF2A2A",
        strokeWidth: 14,
      }}
      displayFont={PSYCH_HINDI_FONT}
      uiFont={PSYCH_UI_FONT}
      topOffsetPx={248}
    />
  );
};
