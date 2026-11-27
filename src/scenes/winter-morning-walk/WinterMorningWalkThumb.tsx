import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { FocalSpotlight, RubberStamp, TopTitle } from "../../engine";

/**
 * 1080x1920 High-CTR Thumbnail Poster for WinterMorningWalkShort.
 * Crisp minimal elements: 1 headline, Lungs + Cigarette hero, single GALAT! stamp.
 */
export const WinterMorningWalkThumb: React.FC = () => {
  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#060910",
        overflow: "hidden",
      }}
    >
      <Img
        src={staticFile("winter-morning-walk/bg-park-smog.png")}
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          objectFit: "cover",
          filter: "brightness(0.54) contrast(1.18) saturate(0.85)",
        }}
      />

      <FocalSpotlight innerRadiusPct={26} edgeOpacity={0.86} tintColor="48, 6, 10" />

      {/* Clean single-line hook */}
      <TopTitle
        punchLine="MORNING WALK DANGER!"
        emotion="danger"
        setupFontSize={46}
        top="7.0%"
        delayFrames={-30}
      />

      {/* Giant Lungs + Smoking Cigarette */}
      <div
        style={{
          position: "absolute",
          top: 420,
          left: 40,
          right: 40,
          height: 860,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Img
          src={staticFile("winter-morning-walk/prop-lungs-alveoli.png")}
          style={{
            width: 680,
            height: 760,
            objectFit: "contain",
            filter: "drop-shadow(0 0 54px rgba(255,59,48,0.62))",
          }}
        />
        <Img
          src={staticFile("winter-morning-walk/cutout-cigarette.png")}
          style={{
            position: "absolute",
            left: 55,
            top: 90,
            width: 300,
            height: 580,
            objectFit: "contain",
            transform: "rotate(-22deg)",
            filter: "drop-shadow(0 20px 38px rgba(0,0,0,0.9))",
          }}
        />
      </div>

      <RubberStamp
        text="300+ AQI"
        subText="WATCH NOW"
        delayFrames={-20}
        color="#FF3B30"
        fillColor="rgba(16, 8, 10, 0.9)"
        rotate={-9}
        fontSize={82}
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
