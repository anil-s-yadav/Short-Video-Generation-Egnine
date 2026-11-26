import React from "react";
import { antonFont, bebasFont } from "../components/paper/fonts";
import { getEditorialTheme } from "../styles/editorialThemes";
import { DEMONOIR_STYLE } from "../scenes/demo-noir/captionsConfig";

export const DemoNoirThumb: React.FC = () => {
  const theme = getEditorialTheme(DEMONOIR_STYLE);
  return (
    <div
      style={{
        width: 1080,
        height: 1920,
        background: `radial-gradient(circle at 50% 42%, ${theme.accentPrimary}35 0%, ${theme.bgBase} 68%, #020305 100%)`,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: "0 60px",
      }}
    >
      <div style={{ fontFamily: bebasFont, fontSize: 40, letterSpacing: "6px", color: theme.highlightColor }}>
        NOVEL FACTS // {theme.id.toUpperCase()}
      </div>
      <div
        style={{
          fontFamily: antonFont,
          fontSize: 132,
          lineHeight: 0.94,
          color: theme.textColor,
          textAlign: "center",
          marginTop: 24,
          WebkitTextStroke: "8px #05070B",
          paintOrder: "stroke fill",
        }}
      >
        DEMO TOPIC
      </div>
    </div>
  );
};
