import { CaptionsConfig } from "../../types";
import { EditorialStyleId, getEditorialTheme } from "../../styles/editorialThemes";

export const DEMONOIR_STYLE: EditorialStyleId = "kinetic-noir";
export const DEMONOIR_FPS = 30;
export const DEMONOIR_SCENE1_FRAMES = 270;
export const DEMONOIR_SCENE2_FRAMES = 360;
export const DEMONOIR_SCENE3_FRAMES = 270;
export const DEMONOIR_TOTAL_FRAMES = 900;

const theme = getEditorialTheme(DEMONOIR_STYLE);

export const DEMONOIR_CAPTIONS_CONFIG: CaptionsConfig = {
  enabled: true,
  highlightColor: theme.highlightColor,
  textColor: theme.textColor,
  backgroundColor: "transparent",
  fontSize: 48,
  position: "bottom",
  safeZoneBottom: 440,
  maxWidth: 820,
};
