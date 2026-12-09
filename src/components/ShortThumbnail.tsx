import React from "react";
import { VideoProjectConfig } from "../types";
import { ViralThumbnail } from "../engine/ViralThumbnail";

/**
 * Legacy-compatible high-CTR ShortThumbnail backed by the ViralThumbnail engine.
 */
export const ShortThumbnail: React.FC<VideoProjectConfig> = ({
  title = "THE BIG TRAP",
  topic = "SHOCKING TRUTH",
  theme,
  scenes,
}) => {
  const broll = scenes?.[0]?.broll;
  const isVideo = typeof broll === "string" && /\.(mp4|mov|webm|m4v)$/i.test(broll);
  const accentColor = theme?.primaryColor || "#FF2D20";
  const highlightColor = theme?.accentColor || "#FACC15";

  return (
    <ViralThumbnail
      clipSrc={isVideo ? broll : undefined}
      imageSrc={!isVideo && broll ? broll : undefined}
      headline={title}
      stampText={topic}
      bottomHook="WAIT TILL END! 👀"
      accentColor={accentColor}
      highlightColor={highlightColor}
    />
  );
};
