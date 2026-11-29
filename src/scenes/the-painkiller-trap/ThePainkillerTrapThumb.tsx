import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { FocalSpotlight, RubberStamp, TopTitle } from "../../engine";

/**
 * 1080x1920 High-CTR Thumbnail Poster for ThePainkillerTrapShort.
 * Clean high-contrast cover: "PAINKILLER SE" / "KIDNEY FAIL?", anatomical kidney + pill blister + CHOKING! stamp.
 */
export const ThePainkillerTrapThumb: React.FC = () => {
  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#06080D",
        overflow: "hidden",
      }}
    >
      <Img
        src={staticFile("the-painkiller-trap/bg-headache-man.png")}
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          objectFit: "cover",
          objectPosition: "center 28%",
          filter: "brightness(0.45) contrast(1.2)",
        }}
      />

      <FocalSpotlight innerRadiusPct={26} edgeOpacity={0.88} tintColor="52, 8, 12" />

      <TopTitle
        setupLine="PAINKILLER SE"
        punchLine="KIDNEY DAMAGE?"
        emotion="danger"
        setupFontSize={52}
        top="6.8%"
        delayFrames={-30}
      />

      {/* Anatomical Kidney + Painkiller Blister */}
      <div
        style={{
          position: "absolute",
          top: 410,
          left: 40,
          right: 40,
          height: 860,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Img
          src={staticFile("the-painkiller-trap/cutout-kidney.png")}
          style={{
            width: 580,
            height: 760,
            objectFit: "contain",
            transform: "translateX(85px)",
            filter: "drop-shadow(0 0 54px rgba(255,59,48,0.68))",
          }}
        />
        <Img
          src={staticFile("the-painkiller-trap/cutout-blister.png")}
          style={{
            position: "absolute",
            left: 36,
            top: 170,
            width: 390,
            height: 520,
            objectFit: "contain",
            transform: "rotate(-14deg)",
            filter: "drop-shadow(0 24px 44px rgba(0,0,0,0.92)) drop-shadow(0 0 28px rgba(255,59,48,0.4))",
          }}
        />
      </div>

      <RubberStamp
        text="CHOKING!"
        subText="WATCH 3 RULES"
        delayFrames={-20}
        color="#FF3B30"
        fillColor="rgba(16, 6, 8, 0.92)"
        rotate={-8}
        fontSize={76}
        enableSfx={false}
        style={{
          position: "absolute",
          top: 1120,
          left: 0,
          right: 0,
          display: "flex",
          justifyContent: "center",
        }}
      />
    </AbsoluteFill>
  );
};
