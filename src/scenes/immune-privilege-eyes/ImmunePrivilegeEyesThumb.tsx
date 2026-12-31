import React from "react";
import { ViralThumbnail } from "../../engine";
import { IMMUNE_HINDI_FONT, IMMUNE_UI_FONT } from "./ImmunePrivilegeEyes";

export const ImmunePrivilegeEyesThumb: React.FC = () => (
  <ViralThumbnail
    clipSrc="immune-privilege-eyes/processed/clip_01_hook_two_eyes.mp4"
    clipStartFrom={0}
    mediaScale={1.02}
    mediaTransformOrigin="50% 45%"
    mediaObjectPosition="center center"
    mediaFilter="brightness(1.06) contrast(1.12) saturate(1.14)"
    scrimOpacity={0.34}
    accentColor="#FF3B30"
    highlightColor="#FFD43B"
    headline="एक चोट, दोनों आँखें अंधी?!"
    headlineAccent="दोनों आँखें अंधी?!"
    headlineFontSize={80}
    spotlight={{ x: 805, y: 970, radius: 135, color: "#FF3B30" }}
    arrow={{ x1: 870, y1: 1295, cx: 865, cy: 1175, x2: 830, y2: 1095, color: "#FFD43B", strokeWidth: 13 }}
    displayFont={IMMUNE_HINDI_FONT}
    uiFont={IMMUNE_UI_FONT}
    topOffsetPx={248}
  />
);
