import React from "react";
import { PSYCH_HINDI_FONT, PSYCH_UI_FONT, ViralThumbnail } from "../../engine";

/**
 * YouTube Home-Screen & Shorts-Shelf safe 9:16 thumbnail (single Hindi headline only).
 * Follows the ViralThumbnail standard:
 * - Single 2-4 word Hindi headline at topOffsetPx=248 (zero stamps, zero top pills, zero bottom text)
 * - Dashed spotlight reticle (no label) locked directly onto the tiny brass safety plug (477, 814)
 * - Bold curved red CTR arrow sweeping from lower-right strictly inside y=520..1280px
 */
export const CookerSafetyPlugThumb: React.FC = () => {
  return (
    <ViralThumbnail
      imageSrc="cooker-safety-plug/thumb_hero_base.png"
      mediaScale={1.0}
      mediaTransformOrigin="center center"
      mediaObjectPosition="center center"
      mediaFilter="contrast(1.16) saturate(1.22) brightness(1.04)"
      accentColor="#FF2A2A"
      highlightColor="#FFD700"
      headline="सीटी नहीं, ये बचाए!"
      headlineAccent="ये बचाए!"
      headlineFontSize={88}
      feedSafe
      singleHeadlineOnly
      spotlight={{
        x: 477,
        y: 814,
        radius: 68,
        color: "#FFD700",
      }}
      arrow={{
        x1: 815,
        y1: 1125,
        cx: 720,
        cy: 925,
        x2: 552,
        y2: 842,
        color: "#FF2A2A",
        strokeWidth: 14,
      }}
      displayFont={PSYCH_HINDI_FONT}
      uiFont={PSYCH_UI_FONT}
      topOffsetPx={248}
    />
  );
};
