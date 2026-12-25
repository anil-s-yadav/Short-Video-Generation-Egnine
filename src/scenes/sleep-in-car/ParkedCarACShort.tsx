import React from "react";
import {
  AbsoluteFill,
  Audio,
  Easing,
  Img,
  OffthreadVideo,
  Sequence,
  interpolate,
  staticFile,
  useCurrentFrame,
} from "remotion";
import {
  BGM_BEDS,
  CUE_TIMES_SEC,
  SFX_CUES,
  SLEEP_IN_CAR_FPS,
  SLEEP_IN_CAR_SCENES,
  SLEEP_IN_CAR_TOTAL_FRAMES,
  SLEEP_IN_CAR_VOICE_SRC,
  SceneTimingConfig,
  getSceneFrameRange,
  secToFrame,
} from "../../config/timeline";
import { GlossyBadge } from "./components/GlossyBadge";
import { CabinAirLoop, ExhaustSeepArrows, FreshBreezeRibbons } from "./components/XRayArrows";
import { IconPill } from "./components/IconPill";
import { ImpactStamp200x } from "./components/ImpactStamp200x";
import { FilmOverlay } from "./components/FilmOverlay";

/** Relative frame helper converting a global cue timestamp (seconds) into a scene-local frame. */
const relFrame = (scene: SceneTimingConfig, globalSec: number): number =>
  Math.max(0, secToFrame(globalSec - scene.startSec));

const computeShake = (frame: number, atFrame: number, durFrames: number, px: number) => {
  if (frame < atFrame || frame >= atFrame + durFrames) return { x: 0, y: 0 };
  const s = frame - atFrame;
  const decay = 1 - s / durFrames;
  const seq = [
    [1, -0.75],
    [-1, 0.9],
    [0.8, 0.7],
    [-0.9, -0.6],
    [0.6, -0.8],
  ];
  const [dx, dy] = seq[s % seq.length];
  return { x: dx * px * decay, y: dy * px * decay };
};

/** Animated glowing ripple ring used on Scene 03 LED click & Scene 11 phone share tap. */
const RippleRing: React.FC<{
  atFrame: number;
  cx: number;
  cy: number;
  color: string;
  maxRadius?: number;
  durationFrames?: number;
}> = ({ atFrame, cx, cy, color, maxRadius = 150, durationFrames = 26 }) => {
  const frame = useCurrentFrame();
  if (frame < atFrame || frame >= atFrame + durationFrames) return null;
  const t = (frame - atFrame) / durationFrames;
  const ease = Easing.out(Easing.cubic)(t);
  const r1 = 18 + ease * maxRadius;
  const r2 = 12 + Math.max(0, ease - 0.16) * (maxRadius * 0.92);
  const op1 = (1 - t) * 0.92;
  const op2 = Math.max(0, 1 - t * 1.15) * 0.65;

  return (
    <svg
      width="1080"
      height="1920"
      viewBox="0 0 1080 1920"
      style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
    >
      <circle cx={cx} cy={cy} r={r1} fill="none" stroke={color} strokeWidth={8 * (1 - t * 0.5)} opacity={op1} />
      {ease > 0.16 && (
        <circle cx={cx} cy={cy} r={r2} fill={color} fillOpacity={op2 * 0.18} stroke={color} strokeWidth={4} opacity={op2} />
      )}
    </svg>
  );
};

const SceneWrapper: React.FC<{ scene: SceneTimingConfig }> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { durationFrames } = getSceneFrameRange(scene);

  // Smooth continuous Meanwhile Mayank camera push / pull-back
  const easeFn =
    scene.scaleEasing === "linear"
      ? Easing.linear
      : scene.scaleEasing === "inOut"
      ? Easing.inOut(Easing.cubic)
      : Easing.out(Easing.cubic);

  const baseScale = interpolate(frame, [0, Math.max(1, durationFrames - 1)], [scene.scaleFrom, scene.scaleTo], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: easeFn,
  });

  // Snappy 6-frame zoom-cut entry impulse on transitions
  const entryZoomBoost =
    scene.transitionIn === "zoom-cut"
      ? interpolate(frame, [0, 6], [0.06, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: Easing.out(Easing.cubic),
        })
      : scene.transitionIn === "warm-flash"
      ? interpolate(frame, [0, 8], [0.04, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: Easing.out(Easing.cubic),
        })
      : 0;

  const entryBlur =
    scene.transitionIn === "zoom-cut"
      ? interpolate(frame, [0, 5], [4.5, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })
      : 0;

  const entryBright =
    scene.transitionIn === "zoom-cut"
      ? interpolate(frame, [0, 6], [1.22, 1.0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })
      : 1.0;

  // Gentle micro drift
  const driftX = scene.driftX
    ? interpolate(frame, [0, durationFrames], [-scene.driftX / 2, scene.driftX / 2], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })
    : 0;
  const driftY = scene.driftY
    ? interpolate(frame, [0, durationFrames], [scene.driftY / 2, -scene.driftY / 2], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })
    : 0;

  // Impact camera shakes synced strictly to spoken cues
  let shake = { x: 0, y: 0 };
  if (scene.id === 1) {
    shake = computeShake(frame, relFrame(scene, CUE_TIMES_SEC.s01Warning), 4, 6);
  } else if (scene.id === 2) {
    shake = computeShake(frame, relFrame(scene, CUE_TIMES_SEC.s02Cross), 3, 6);
  } else if (scene.id === 7) {
    shake = computeShake(frame, relFrame(scene, CUE_TIMES_SEC.s07Impact200x), 5, 8);
  }

  // Scene 08 gradual somber exposure darkening ("और आँख फिर नहीं खुलती")
  const s08DarkStart = relFrame(scene, CUE_TIMES_SEC.s08DarkenStart);
  const s08DarkMul =
    scene.id === 8
      ? interpolate(frame, [s08DarkStart, durationFrames - 1], [1.0, 0.56], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: Easing.inOut(Easing.cubic),
        })
      : 1.0;

  const s08VigOpacity =
    scene.id === 8
      ? interpolate(frame, [s08DarkStart - 10, durationFrames - 1], [0.0, 0.72], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : 0.0;

  // Scene 02 red flash pulse on ❌ slam
  const s02CrossF = relFrame(scene, CUE_TIMES_SEC.s02Cross);
  const s02RedFlash =
    scene.id === 2 && frame >= s02CrossF && frame < s02CrossF + 7
      ? interpolate(frame, [s02CrossF, s02CrossF + 1, s02CrossF + 7], [0, 0.28, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : 0;

  // Scene 09 bright warm light-flash cross-cut breaking out of darkness
  const s09Flash =
    scene.transitionIn === "warm-flash"
      ? interpolate(frame, [0, 2, 8], [0.85, 0.92, 0.0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : 0;

  const totalBright = entryBright * s08DarkMul;
  const combinedFilter =
    entryBlur > 0.1
      ? `${scene.gradeFilter} brightness(${totalBright.toFixed(3)}) blur(${entryBlur.toFixed(2)}px)`
      : `${scene.gradeFilter} brightness(${totalBright.toFixed(3)})`;

  return (
    <AbsoluteFill style={{ backgroundColor: "#040608", overflow: "hidden" }}>
      {/* Camera-transformed video + world-locked X-ray/ripple overlays */}
      <AbsoluteFill
        style={{
          transform: `translate(${(driftX + shake.x).toFixed(2)}px, ${(driftY + shake.y).toFixed(2)}px) scale(${(
            baseScale + entryZoomBoost
          ).toFixed(4)})`,
          transformOrigin: `${scene.originX} ${scene.originY}`,
          filter: combinedFilter,
        }}
      >
        {/\.(png|jpe?g|webp)$/i.test(scene.clipSrc) ? (
          <Img
            src={staticFile(scene.clipSrc)}
            style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "center center" }}
          />
        ) : (
          <OffthreadVideo
            src={staticFile(scene.clipSrc)}
            startFrom={scene.startFrom}
            playbackRate={scene.playbackRate}
            muted
            volume={0}
            style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "center center" }}
          />
        )}

        {/* World-locked overlays that track zoom/drift seamlessly */}
        {scene.id === 3 && (
          <RippleRing
            atFrame={relFrame(scene, CUE_TIMES_SEC.s03LedClick)}
            cx={424}
            cy={1097}
            color="#FFA31A"
            maxRadius={155}
            durationFrames={34}
          />
        )}
        {scene.id === 4 && <CabinAirLoop />}
        {scene.id === 5 && <ExhaustSeepArrows />}
        {scene.id === 10 && <FreshBreezeRibbons />}
        {scene.id === 11 && (
          <RippleRing
            atFrame={relFrame(scene, CUE_TIMES_SEC.s11SharePulse)}
            cx={546}
            cy={1468}
            color="#10B981"
            maxRadius={140}
            durationFrames={36}
          />
        )}
      </AbsoluteFill>

      {/* Scene 05 subtle darkening danger vignette */}
      {scene.id === 5 && (
        <AbsoluteFill
          style={{
            background: "radial-gradient(circle at 46% 58%, rgba(0,0,0,0) 34%, rgba(28, 6, 6, 0.42) 100%)",
            pointerEvents: "none",
          }}
        />
      )}

      {/* Scene 08 drifting dark mist + deep teal-black radial vignette */}
      {scene.id === 8 && s08VigOpacity > 0.01 && (
        <>
          <AbsoluteFill
            style={{
              background:
                "radial-gradient(circle at 50% 42%, rgba(4, 18, 24, 0.05) 18%, rgba(2, 10, 14, 0.88) 78%, rgba(1, 3, 5, 0.98) 100%)",
              opacity: s08VigOpacity,
              pointerEvents: "none",
            }}
          />
          <AbsoluteFill
            style={{
              background: `linear-gradient(180deg, rgba(2, 12, 18, ${(s08VigOpacity * 0.6).toFixed(2)}) 0%, rgba(2, 12, 18, 0) 45%, rgba(1, 6, 10, ${(
                s08VigOpacity * 0.85
              ).toFixed(2)}) 100%)`,
              transform: `translateY(${interpolate(frame, [0, durationFrames], [30, -30]).toFixed(1)}px)`,
              pointerEvents: "none",
            }}
          />
        </>
      )}

      {/* Screen-space glossy 3D documentary badges (STRICTLY ZERO SUBTITLES) */}
      {scene.id === 1 && (
        <div
          style={{
            position: "absolute",
            top: "26%",
            left: 0,
            right: 0,
            display: "flex",
            justifyContent: "center",
            pointerEvents: "none",
            zIndex: 55,
          }}
        >
          <GlossyBadge variant="warning" atFrame={relFrame(scene, CUE_TIMES_SEC.s01Warning)} size={190} pulseGlow />
        </div>
      )}

      {scene.id === 2 && (
        <div
          style={{
            position: "absolute",
            left: 445,
            top: 660,
            pointerEvents: "none",
            zIndex: 55,
          }}
        >
          <GlossyBadge
            variant="check"
            atFrame={relFrame(scene, CUE_TIMES_SEC.s02Check)}
            hideAtFrame={relFrame(scene, CUE_TIMES_SEC.s02Cross)}
            size={156}
          />
          <div style={{ position: "absolute", inset: 0 }}>
            <GlossyBadge
              variant="cross"
              atFrame={relFrame(scene, CUE_TIMES_SEC.s02Cross)}
              size={168}
              damping={10}
              stiffness={280}
              pulseGlow
            />
          </div>
        </div>
      )}

      {scene.id === 6 && (
        <div
          style={{
            position: "absolute",
            top: "24%",
            left: 52,
            display: "flex",
            flexDirection: "row",
            alignItems: "center",
            gap: 34,
            pointerEvents: "none",
            zIndex: 55,
          }}
        >
          <IconPill kind="scent" atFrame={relFrame(scene, CUE_TIMES_SEC.s06NoScent)} />
          <IconPill kind="color" atFrame={relFrame(scene, CUE_TIMES_SEC.s06NoColor)} />
        </div>
      )}

      {scene.id === 7 && <ImpactStamp200x atFrame={relFrame(scene, CUE_TIMES_SEC.s07Impact200x)} />}

      {scene.id === 9 && (
        <div
          style={{
            position: "absolute",
            top: "24%",
            left: 0,
            right: 0,
            display: "flex",
            justifyContent: "center",
            pointerEvents: "none",
            zIndex: 55,
          }}
        >
          <GlossyBadge variant="check" atFrame={relFrame(scene, CUE_TIMES_SEC.s09KeyOffCheck)} size={184} />
        </div>
      )}

      {scene.id === 10 && (
        <div
          style={{
            position: "absolute",
            top: "22%",
            right: 110,
            pointerEvents: "none",
            zIndex: 55,
          }}
        >
          <GlossyBadge variant="check" atFrame={relFrame(scene, CUE_TIMES_SEC.s10WindowCheck)} size={156} />
        </div>
      )}

      {/* Scene 02 red impact flash */}
      {s02RedFlash > 0.005 && (
        <AbsoluteFill style={{ backgroundColor: "#FF1E2D", opacity: s02RedFlash, pointerEvents: "none", zIndex: 60 }} />
      )}

      {/* Scene 09 warm daylight flash cross-cut */}
      {s09Flash > 0.005 && (
        <AbsoluteFill style={{ backgroundColor: "#FFF3D6", opacity: s09Flash, pointerEvents: "none", zIndex: 65 }} />
      )}
    </AbsoluteFill>
  );
};

/**
 * ParkedCarACShort — 1080×1920 @ 30fps
 * Combines TUBEGENIX Documentary realism (zero subtitles, glossy 3D safety icons, X-ray overlays,
 * family-share ending) with Meanwhile Mayank editing energy (dynamic eased pushes/pull-backs,
 * snappy 6f zoom/exposure cuts, impact shakes, cohesive color grades, grain, and layered SFX).
 */
export const ParkedCarACShort: React.FC = () => {
  const frame = useCurrentFrame();
  const fadeStartF = secToFrame(CUE_TIMES_SEC.outroFadeStart);
  const outroFadeOpacity = interpolate(frame, [fadeStartF, SLEEP_IN_CAR_TOTAL_FRAMES - 1], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.in(Easing.quad),
  });

  return (
    <AbsoluteFill style={{ backgroundColor: "#040608", overflow: "hidden" }}>
      {/* Primary crisp Hindi narration (1.0 = 100%, unmodified duration = 52.24s) */}
      <Audio src={staticFile(SLEEP_IN_CAR_VOICE_SRC)} volume={1.0} />

      {/* Crossfading background music beds (dark tension 0:00–0:40 → warm relief 0:40–end) */}
      {BGM_BEDS.map((bed, idx) => {
        const from = Math.max(0, secToFrame(bed.atSec));
        const maxDur = Math.max(1, SLEEP_IN_CAR_TOTAL_FRAMES - from);
        const dur = Math.min(maxDur, secToFrame(bed.durationSec));
        const fadeInF = Math.max(1, secToFrame(bed.fadeInSec));
        const fadeOutF = Math.max(1, secToFrame(bed.fadeOutSec));
        return (
          <Sequence key={`bgm-${bed.src}-${idx}`} from={from} durationInFrames={dur} layout="none">
            <Audio
              src={staticFile(bed.src)}
              startFrom={secToFrame(bed.startOffsetSec ?? 0)}
              loop
              volume={(f) => {
                const inMul = interpolate(f, [0, fadeInF], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
                const outMul = interpolate(f, [Math.max(0, dur - fadeOutF), dur], [1, 0], {
                  extrapolateLeft: "clamp",
                  extrapolateRight: "clamp",
                });
                return bed.volume * Math.min(inMul, outMul);
              }}
            />
          </Sequence>
        );
      })}

      {/* Layered procedural WAV SFX */}
      {SFX_CUES.map((cue, idx) => {
        const from = Math.max(0, secToFrame(cue.atSec));
        const maxDur = Math.max(1, SLEEP_IN_CAR_TOTAL_FRAMES - from);
        const dur = cue.durationSec ? Math.min(maxDur, secToFrame(cue.durationSec)) : maxDur;
        return (
          <Sequence key={`${cue.src}-${from}-${idx}`} from={from} durationInFrames={dur} layout="none">
            <Audio src={staticFile(cue.src)} volume={cue.volume} />
          </Sequence>
        );
      })}

      {/* 11 visual scenes (all raw AI clip audio muted) */}
      {SLEEP_IN_CAR_SCENES.map((scene) => {
        const { startFrame, durationFrames } = getSceneFrameRange(scene);
        return (
          <Sequence key={scene.id} from={startFrame} durationInFrames={durationFrames} premountFor={Math.round(SLEEP_IN_CAR_FPS * 0.4)}>
            <SceneWrapper scene={scene} />
          </Sequence>
        );
      })}

      {/* Global cohesive vignette, subtle grain, and @NovelFacts watermark */}
      <FilmOverlay />

      {/* Smooth 0.5s warm fade to black right after final word finishes (NO loop) */}
      {outroFadeOpacity > 0.005 && (
        <AbsoluteFill
          style={{
            backgroundColor: "#0A0705",
            opacity: outroFadeOpacity,
            pointerEvents: "none",
            zIndex: 98,
          }}
        />
      )}
    </AbsoluteFill>
  );
};
