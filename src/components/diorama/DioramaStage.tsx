import React, { createContext, useContext } from "react";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  random,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

export type DioramaWorld = "reality" | "mustard" | "micro" | "proof";

export interface DioramaCameraState {
  panX: number;
  panY: number;
  zoom: number;
}

const DioramaCameraContext = createContext<DioramaCameraState>({
  panX: 0,
  panY: 0,
  zoom: 1,
});

export const useDioramaCamera = (): DioramaCameraState =>
  useContext(DioramaCameraContext);

export interface DioramaStageProps {
  world: DioramaWorld;
  /** Gentle organic handheld camera breathing drift (default true) */
  cameraBreath?: boolean;
  /** [startScale, endScale] across the shot Sequence duration */
  zoomRange?: [number, number];
  /** Optional linear-eased camera drift in pixels across the shot */
  panRange?: { x?: [number, number]; y?: [number, number] };
  /** Diagonal volumetric top-left studio/daylight rays */
  showSunbeams?: boolean;
  /** Seeded floating atmospheric dust motes */
  showDustMotes?: boolean;
  /** Subtle notebook vertical fold (<= 0.10 opacity) & left punch-holes for mustard/proof worlds only */
  showPaperFold?: boolean;
  /** Vignette corner darkening strength (0..0.85) */
  vignetteIntensity?: number;
  /** Seed prefix for deterministic dust mote positions */
  seed?: string;
  children?: React.ReactNode;
}

const WORLD_THEMES: Record<
  DioramaWorld,
  {
    bg: string;
    beamColor: string;
    defaultVignette: number;
    defaultSunbeams: boolean;
    defaultPaperFold: boolean;
    dustColor: string;
  }
> = {
  reality: {
    bg: "radial-gradient(circle at 38% 30%, #F7EFE2 0%, #D9CFC0 56%, #8F877B 100%)",
    beamColor: "rgba(255, 244, 212, 0.22)",
    defaultVignette: 0.22,
    defaultSunbeams: true,
    defaultPaperFold: false,
    dustColor: "rgba(255, 248, 224, 0.55)",
  },
  mustard: {
    bg: "radial-gradient(circle at 36% 26%, #E5B952 0%, #C8962E 52%, #8A6114 100%)",
    beamColor: "rgba(255, 240, 185, 0.20)",
    defaultVignette: 0.28,
    defaultSunbeams: true,
    defaultPaperFold: true,
    dustColor: "rgba(255, 242, 198, 0.52)",
  },
  micro: {
    bg: "radial-gradient(circle at 46% 42%, #1D2C3F 0%, #0D1622 52%, #05080D 100%)",
    beamColor: "rgba(120, 195, 255, 0.12)",
    defaultVignette: 0.44,
    defaultSunbeams: false,
    defaultPaperFold: false,
    dustColor: "rgba(170, 220, 255, 0.45)",
  },
  proof: {
    bg: "radial-gradient(circle at 44% 28%, #E7DCC6 0%, #CBBBA0 58%, #8F7E65 100%)",
    beamColor: "rgba(255, 246, 224, 0.18)",
    defaultVignette: 0.26,
    defaultSunbeams: false,
    defaultPaperFold: true,
    dustColor: "rgba(255, 247, 226, 0.40)",
  },
};

const DUST_COUNT = 22;

/**
 * DioramaStage — Root 2.5D stage implementing the 4-World Color System,
 * subtle handheld breathing, volumetric light shafts, dust motes, and
 * <= 0.10 opacity notebook texture for mustard/proof worlds (Ban 5 safe).
 */
export const DioramaStage: React.FC<DioramaStageProps> = ({
  world,
  cameraBreath = true,
  zoomRange = [1.0, 1.04],
  panRange,
  showSunbeams,
  showDustMotes = true,
  showPaperFold,
  vignetteIntensity,
  seed = "diorama",
  children,
}) => {
  const frame = useCurrentFrame();
  const { durationInFrames, fps } = useVideoConfig();
  const theme = WORLD_THEMES[world];

  const safeDur = Math.max(1, durationInFrames - 1);
  const progress = Math.min(1, Math.max(0, frame / safeDur));
  const easedProgress = Easing.inOut(Easing.quad)(progress);

  const zoom = interpolate(easedProgress, [0, 1], [zoomRange[0], zoomRange[1]]);
  const driftX = panRange?.x
    ? interpolate(easedProgress, [0, 1], [panRange.x[0], panRange.x[1]])
    : 0;
  const driftY = panRange?.y
    ? interpolate(easedProgress, [0, 1], [panRange.y[0], panRange.y[1]])
    : 0;

  const t = frame / Math.max(1, fps);
  const breathX = cameraBreath ? Math.sin(t * 1.15) * 4.5 + Math.cos(t * 0.47) * 2.5 : 0;
  const breathY = cameraBreath ? Math.cos(t * 0.88) * 3.8 + Math.sin(t * 0.41) * 2.0 : 0;
  const breathRot = cameraBreath ? Math.sin(t * 0.62) * 0.18 : 0;

  const panX = driftX + breathX;
  const panY = driftY + breathY;

  const beamsEnabled = showSunbeams ?? theme.defaultSunbeams;
  const foldEnabled =
    (showPaperFold ?? theme.defaultPaperFold) &&
    (world === "mustard" || world === "proof");
  const vig = Math.max(0, Math.min(0.85, vignetteIntensity ?? theme.defaultVignette));

  const cameraState: DioramaCameraState = { panX, panY, zoom };

  return (
    <DioramaCameraContext.Provider value={cameraState}>
      <AbsoluteFill
        style={{
          background: theme.bg,
          overflow: "hidden",
        }}
      >
        {/* Camera-driven scene layer */}
        <AbsoluteFill
          style={{
            transform: `translate(${panX.toFixed(2)}px, ${panY.toFixed(2)}px) scale(${zoom.toFixed(4)}) rotate(${breathRot.toFixed(3)}deg)`,
            transformOrigin: "center center",
          }}
        >
          {children}
        </AbsoluteFill>

        {/* Subtle tactile paper fold (strictly <= 0.10 opacity, soft offset away from faces) */}
        {foldEnabled && (
          <>
            <AbsoluteFill
              style={{
                pointerEvents: "none",
                background:
                  "repeating-linear-gradient(0deg, rgba(60, 42, 16, 0.035) 0px, rgba(60, 42, 16, 0.035) 1px, transparent 1px, transparent 6px)",
                opacity: 0.9,
                zIndex: 52,
              }}
            />
            <div
              style={{
                position: "absolute",
                top: 0,
                bottom: 0,
                left: "21%",
                width: 44,
                pointerEvents: "none",
                background:
                  "linear-gradient(90deg, transparent 0%, rgba(25, 16, 5, 0.09) 46%, rgba(255, 250, 232, 0.08) 54%, transparent 100%)",
                opacity: 0.95,
                zIndex: 53,
              }}
            />
            {[280, 620, 960, 1300, 1640].map((cy, idx) => (
              <div
                key={idx}
                style={{
                  position: "absolute",
                  left: 18,
                  top: cy,
                  width: 24,
                  height: 24,
                  borderRadius: "50%",
                  backgroundColor: "rgba(38, 25, 8, 0.22)",
                  boxShadow:
                    "inset 0 2px 4px rgba(0, 0, 0, 0.35), 0 1px 0 rgba(255, 245, 210, 0.24)",
                  opacity: 0.55,
                  pointerEvents: "none",
                  zIndex: 53,
                }}
              />
            ))}
          </>
        )}

        {/* Top-left volumetric light shafts */}
        {beamsEnabled && (
          <AbsoluteFill
            style={{
              pointerEvents: "none",
              zIndex: 54,
              background: `linear-gradient(128deg, ${theme.beamColor} 0%, rgba(255, 245, 215, 0.06) 28%, transparent 56%)`,
              mixBlendMode: "screen",
            }}
          />
        )}

        {/* Seeded floating dust motes */}
        {showDustMotes && (
          <AbsoluteFill style={{ pointerEvents: "none", zIndex: 55 }}>
            {Array.from({ length: DUST_COUNT }).map((_, i) => {
              const bx = random(`${seed}-dx-${i}`) * 1080;
              const by = random(`${seed}-dy-${i}`) * 1920;
              const sz = 2.5 + random(`${seed}-ds-${i}`) * 5.5;
              const sp = 0.4 + random(`${seed}-dv-${i}`) * 0.9;
              const phase = random(`${seed}-dp-${i}`) * Math.PI * 2;
              const x = bx + Math.sin(t * sp + phase) * 26;
              const y = (by - t * (10 + sp * 14) + 19200) % 1920;
              const alpha =
                (0.2 + 0.35 * random(`${seed}-da-${i}`)) *
                (0.65 + 0.35 * Math.sin(t * 2.2 + phase));
              return (
                <div
                  key={i}
                  style={{
                    position: "absolute",
                    left: x,
                    top: y,
                    width: sz,
                    height: sz,
                    borderRadius: "50%",
                    backgroundColor: theme.dustColor,
                    opacity: alpha,
                    filter: sz > 5 ? "blur(1.2px)" : "blur(0.4px)",
                  }}
                />
              );
            })}
          </AbsoluteFill>
        )}

        {/* Uniform depth vignette */}
        <AbsoluteFill
          style={{
            pointerEvents: "none",
            zIndex: 56,
            background: `radial-gradient(circle at 50% 45%, rgba(0, 0, 0, 0) 44%, rgba(6, 5, 4, ${(vig * 0.68).toFixed(3)}) 76%, rgba(6, 5, 4, ${vig.toFixed(3)}) 100%)`,
          }}
        />
      </AbsoluteFill>
    </DioramaCameraContext.Provider>
  );
};
