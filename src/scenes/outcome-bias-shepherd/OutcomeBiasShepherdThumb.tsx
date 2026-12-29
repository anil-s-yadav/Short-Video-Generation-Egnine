import React from "react";
import { ViralThumbnail } from "../../engine";
import { V2_HINDI_FONT, V2_UI_FONT } from "./OutcomeBiasShepherdV2";

/**
 * 2D cel-shaded graphic-novel thumbnail (feed-safe single Hindi headline).
 */
export const OutcomeBiasShepherdThumb: React.FC = () => (
  <ViralThumbnail
    clipSrc="outcome-bias-shepherd/clip_01a_wolves_breach.mp4"
    clipStartFrom={16}
    mediaScale={1.2}
    mediaTransformOrigin="50% 10%"
    mediaObjectPosition="center center"
    mediaFilter="brightness(1.08) contrast(1.16) saturate(1.18)"
    scrimOpacity={0.4}
    accentColor="#FF4D4D"
    highlightColor="#FFD43B"
    headline="रक्षक को ही निकाल दिया!"
    headlineAccent="निकाल दिया!"
    headlineFontSize={84}
    spotlight={{ x: 670, y: 1145, radius: 100, color: "#FFD43B" }}
    arrow={{ x1: 905, y1: 1300, cx: 830, cy: 1230, x2: 762, y2: 1185, color: "#FF4D4D", strokeWidth: 13 }}
    displayFont={V2_HINDI_FONT}
    uiFont={V2_UI_FONT}
    topOffsetPx={248}
  />
);
