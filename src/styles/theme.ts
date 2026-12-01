import { loadFont } from "@remotion/google-fonts/Montserrat";
import { ThemeConfig } from "../types";

export const { fontFamily: montserratFont } = loadFont("normal", {
  weights: ["600", "700", "800", "900"],
  subsets: ["latin"],
  ignoreTooManyRequestsWarning: true,
});

export const defaultTheme: ThemeConfig = {
  primaryColor: "#3B82F6",
  accentColor: "#F59E0B",
  backgroundColor: "#0B0F19",
  textColor: "#F8FAFC",
  cardBackground: "rgba(15, 23, 42, 0.85)",
  fontFamily: montserratFont,
};

export const defaultShadow = "0 20px 40px rgba(0, 0, 0, 0.6)";
export const neonGlow = (color: string) => `0 0 30px ${color}55`;
