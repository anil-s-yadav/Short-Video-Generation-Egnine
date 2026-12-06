import { loadFont as loadNotoSansDevanagari } from "@remotion/google-fonts/NotoSansDevanagari";
import { loadFont as loadMontserrat } from "@remotion/google-fonts/Montserrat";

/**
 * Load Noto Sans Devanagari (weights 700, 800, 900) plus Montserrat for Latin/₹ glyphs.
 */
export const { fontFamily: devanagariFont } = loadNotoSansDevanagari("normal", {
  weights: ["700", "800", "900"],
  subsets: ["devanagari", "latin"],
  ignoreTooManyRequestsWarning: true,
});

export const { fontFamily: numericFont } = loadMontserrat("normal", {
  weights: ["700", "800", "900"],
  subsets: ["latin"],
  ignoreTooManyRequestsWarning: true,
});

export const HINDI_FONT_FAMILY = `${devanagariFont}, ${numericFont}, sans-serif`;
