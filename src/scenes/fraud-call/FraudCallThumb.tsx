import React from "react";
import { ViralThumbnail } from "../../engine";
import { HINDI_CAPTION_FONT, HUD_UI_FONT } from "./fonts";

/**
 * High-CTR 9:16 (1080x1920) Thumbnail Still for FraudCallShort.
 * Built with ViralThumbnail:
 * - Startled red-lit man glaring at glowing bot-eye phone (startFrom=24, unobstructed eyes)
 * - Huge upper Hindi hook + slanted danger stamp above hairline
 * - Glowing target reticle + curved CTR arrow directly onto the bot-eye phone screen
 * - Lower curiosity-gap stakes strip driving immediate tap urgency
 */
export const FraudCallThumb: React.FC = () => {
  return (
    <ViralThumbnail
      clipSrc="fraud-call/clips/01_frame0_trap_call.mp4"
      clipStartFrom={24}
      mediaScale={1.07}
      mediaTransformOrigin="center 34%"
      mediaObjectPosition="center 30%"
      mediaFilter="contrast(1.18) saturate(1.24) brightness(1.04)"
      accentColor="#FF2D20"
      highlightColor="#FACC15"
      liveBadge="UNKNOWN CALL • 00:03"
      headline="'हेलो' मत बोलना!"
      headlineAccent="'हेलो'"
      headlineFontSize={106}
      stampText="🚫 बॉट कॉल ट्रैप!"
      bottomHook="1 'हेलो' → SPAM LIST पक्की! ⚠️"
      spotlight={{
        x: 365,
        y: 1300,
        radius: 132,
        color: "#FACC15",
        label: "BOT ACTIVE!",
      }}
      arrow={{
        x1: 935,
        y1: 700,
        cx: 955,
        cy: 1110,
        x2: 518,
        y2: 1278,
        color: "#FACC15",
        strokeWidth: 14,
      }}
      displayFont={HINDI_CAPTION_FONT}
      uiFont={HUD_UI_FONT}
      topOffsetPx={84}
      bottomOffsetPx={176}
    />
  );
};
