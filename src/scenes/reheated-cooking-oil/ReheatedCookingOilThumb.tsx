import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { FocalSpotlight, RubberStamp, TopTitle } from "../../engine";

/**
 * 1080x1920 High-CTR Thumbnail Poster for ReheatedCookingOilShort.
 * Crisp minimal collage: single-line hook + burning oil kadhai + heart + SLOW POISON stamp.
 */
export const ReheatedCookingOilThumb: React.FC = () => {
  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#06080D",
        overflow: "hidden",
      }}
    >
      <Img
        src={staticFile("reheated-cooking-oil/bg-hot-kadhai.png")}
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          objectFit: "cover",
          filter: "brightness(0.58) contrast(1.2)",
        }}
      />

      <FocalSpotlight innerRadiusPct={26} edgeOpacity={0.86} tintColor="48, 8, 10" />

      <TopTitle
        setupLine="COOKING OIL SE"
        punchLine="HEART ATTACK?"
        emotion="danger"
        setupFontSize={52}
        top="6.8%"
        delayFrames={-30}
      />

      {/* Giant Heart + Black Burnt Oil contrast */}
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
          src={staticFile("reheated-cooking-oil/cutout-heart.png")}
          style={{
            width: 560,
            height: 760,
            objectFit: "contain",
            transform: "translateX(80px)",
            filter: "drop-shadow(0 0 54px rgba(255,59,48,0.68))",
          }}
        />
        <Img
          src={staticFile("reheated-cooking-oil/cutout-black-oil-bowl.png")}
          style={{
            position: "absolute",
            left: 36,
            top: 230,
            width: 390,
            height: 390,
            objectFit: "contain",
            filter: "drop-shadow(0 24px 44px rgba(0,0,0,0.92)) drop-shadow(0 0 28px rgba(255,59,48,0.45))",
          }}
        />
      </div>

      <RubberStamp
        text="SLOW POISON"
        subText="WATCH 3 RULES"
        delayFrames={-20}
        color="#FF3B30"
        fillColor="rgba(16, 6, 8, 0.92)"
        rotate={-8}
        fontSize={74}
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
