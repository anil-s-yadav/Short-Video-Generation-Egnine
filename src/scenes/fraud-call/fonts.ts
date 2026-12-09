import { loadFont as loadNotoSansDevanagari } from "@remotion/google-fonts/NotoSansDevanagari";
import { loadFont as loadMontserrat } from "@remotion/google-fonts/Montserrat";

/**
 * Load Noto Sans Devanagari (weights 700, 800, 900) for viral Hindi captions
 * and Montserrat (700, 800, 900) for crisp HUD badges and numeric counters.
 */
export const { fontFamily: devanagariFont } = loadNotoSansDevanagari("normal", {
  weights: ["700", "800", "900"],
  subsets: ["devanagari", "latin"],
  ignoreTooManyRequestsWarning: true,
});

export const { fontFamily: uiDisplayFont } = loadMontserrat("normal", {
  weights: ["700", "800", "900"],
  subsets: ["latin"],
  ignoreTooManyRequestsWarning: true,
});

export const HINDI_CAPTION_FONT = `${devanagariFont}, ${uiDisplayFont}, sans-serif`;
export const HUD_UI_FONT = `${uiDisplayFont}, ${devanagariFont}, sans-serif`;
