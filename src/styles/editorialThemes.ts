export type EditorialStyleId = "paper-mystery" | "kinetic-noir" | "neon-cinema";

export interface EditorialTheme {
  id: EditorialStyleId;
  label: string;
  description: string;
  bgBase: string;
  accentPrimary: string;
  accentSecondary: string;
  highlightColor: string;
  textColor: string;
  paperColor: string;
  /** Stepped fps for stop-motion styles (null = smooth 30/60fps camera motion) */
  cadenceFps: number | null;
  cameraPushScale: number;
  vignetteStrength: number;
}

export const EDITORIAL_THEMES: Record<EditorialStyleId, EditorialTheme> = {
  "paper-mystery": {
    id: "paper-mystery",
    label: "Paper Mystery (Investigative Documentary)",
    description:
      "Tactile dark charcoal paper texture, 10fps stop-motion cadence, torn cutouts, masking tape, and red ink stamps.",
    bgBase: "#0D0D10",
    accentPrimary: "#10B981",
    accentSecondary: "#E11D48",
    highlightColor: "#F59E0B",
    textColor: "#FFFFFF",
    paperColor: "#EFE6D5",
    cadenceFps: 10,
    cameraPushScale: 1.03,
    vignetteStrength: 0.9,
  },
  "kinetic-noir": {
    id: "kinetic-noir",
    label: "Kinetic Noir (MagnatesMedia / Vox Editorial)",
    description:
      "Moody obsidian contrast, 35mm film vignette, smooth push-in camera motion, crimson highlighter sweeps, and sharp newsprint quotes.",
    bgBase: "#07080C",
    accentPrimary: "#EF4444",
    accentSecondary: "#FACC15",
    highlightColor: "#FACC15",
    textColor: "#F8FAFC",
    paperColor: "#F5EFE6",
    cadenceFps: null,
    cameraPushScale: 1.07,
    vignetteStrength: 0.94,
  },
  "neon-cinema": {
    id: "neon-cinema",
    label: "Neon Cinema (High-Retention Breakdown / Hype)",
    description:
      "Full-bleed color-graded cinema canvas, warm amber-teal rim glow, punchy spring typography, and split comparison slates.",
    bgBase: "#05070E",
    accentPrimary: "#FF9F1C",
    accentSecondary: "#38BDF8",
    highlightColor: "#FF9F1C",
    textColor: "#FFFFFF",
    paperColor: "#0F172A",
    cadenceFps: null,
    cameraPushScale: 1.09,
    vignetteStrength: 0.88,
  },
};

export function getEditorialTheme(styleId?: string): EditorialTheme {
  if (styleId && styleId in EDITORIAL_THEMES) {
    return EDITORIAL_THEMES[styleId as EditorialStyleId];
  }
  return EDITORIAL_THEMES["kinetic-noir"];
}
