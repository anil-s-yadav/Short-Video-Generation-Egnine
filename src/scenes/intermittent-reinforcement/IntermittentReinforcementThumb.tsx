import React from "react";
import { PSYCH_HINDI_FONT, PSYCH_UI_FONT, ViralThumbnail } from "../../engine";

/**
 * YouTube Home-Screen & Shorts-Shelf safe 9:16 thumbnail (single Hindi headline only).
 * Spotlights the fragile golden spark of hope held against a cracked red shadow,
 * strictly inside the feed-safe window (headline y=248, reticle/arrow y=800..1200).
 */
export const IntermittentReinforcementThumb: React.FC = () => {
  return (
    <ViralThumbnail
      imageSrc="intermittent-reinforcement/clips/09_clinging_to_hope.png"
      mediaScale={1.0}
      mediaTransformOrigin="center 46%"
      mediaObjectPosition="center center"
      mediaFilter="contrast(1.18) saturate(1.24) brightness(1.06)"
      accentColor="#FF2A2A"
      highlightColor="#FFD700"
      headline="प्यार नहीं, लत है!"
      headlineAccent="लत है!"
      headlineFontSize={96}
      spotlight={{
        x: 528,
        y: 1020,
        radius: 92,
        color: "#FFD700",
      }}
      arrow={{
        x1: 815,
        y1: 1275,
        cx: 710,
        cy: 1150,
        x2: 616,
        y2: 1068,
        color: "#FF2A2A",
        strokeWidth: 12,
      }}
      displayFont={PSYCH_HINDI_FONT}
      uiFont={PSYCH_UI_FONT}
      topOffsetPx={248}
    />
  );
};
