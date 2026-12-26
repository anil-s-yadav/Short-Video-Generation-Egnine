import React from "react";
import {
  AbsoluteFill,
  Easing,
  Img,
  Sequence,
  interpolate,
  random,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import {
  DioramaStage,
  KineticHeadline,
  PropLayer,
} from "../../components/diorama";

const COOKER_X = 455;
const COOKER_Y = 1159;
const COOKER_W = 760;
const COOKER_H = Math.round(COOKER_W / 1.3018);
const POT_CENTER_X = COOKER_X - Math.round(COOKER_W * 0.12); // ~364

const WHISTLE_X = COOKER_X - COOKER_W * 0.5 + COOKER_W * 0.408; // ~385
const WHISTLE_Y = COOKER_Y - COOKER_H * 0.5 + COOKER_H * 0.135; // ~946
const PLUG_X = COOKER_X - COOKER_W * 0.5 + COOKER_W * 0.502; // ~457
const PLUG_Y = COOKER_Y - COOKER_H * 0.5 + COOKER_H * 0.318; // ~1053

/** Compute damped short camera impact shake */
function calcShake(frame: number, hitFrame: number, dur: number, amp: number): { x: number; y: number } {
  const rel = frame - hitFrame;
  if (rel < 0 || rel > dur) return { x: 0, y: 0 };
  const decay = 1 - rel / Math.max(1, dur);
  return {
    x: Math.sin(rel * 3.1) * amp * decay,
    y: Math.cos(rel * 2.5) * amp * 0.85 * decay,
  };
}

/** Beat 1 (f0..168): Kinetic whip-zoom intro -> whistle snap-zoom -> macro pan onto brass plug */
const HookV2KitchenBeat: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Dynamic camera rig:
  // 0..14   : whip-zoom settle (1.36 -> 1.00)
  // 14..52  : lively slow pan & slight push (1.00 -> 1.08)
  // 52..62  : snappy snap-zoom right onto whistle ("सीटी नहीं") (1.08 -> 1.62)
  // 96..110 : rapid diagonal whip-pan straight onto brass safety plug + tight macro push (1.62 -> 2.10)
  // 160..168: brisk whip-left exit into Beat 2
  const zoomA = interpolate(frame, [0, 14], [1.36, 1.0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const zoomB = interpolate(frame, [14, 52, 62, 96, 110, 162], [1.0, 1.08, 1.62, 1.68, 2.08, 2.22], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });
  const zoom = frame < 14 ? zoomA : zoomB;

  // Shift focus center smoothly across hero cooker -> whistle -> brass plug
  const focusX = interpolate(frame, [0, 52, 62, 96, 110], [455, 430, WHISTLE_X, WHISTLE_X, PLUG_X], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });
  const focusY = interpolate(frame, [0, 52, 62, 96, 110], [1160, 1100, WHISTLE_Y, WHISTLE_Y, PLUG_Y], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });

  // Lively pan sweep + whip exit into mustard table
  const driftPanX = interpolate(frame, [0, 14, 52, 158, 168], [46, 0, -24, 0, -140], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });
  const whipExitBlur = interpolate(frame, [161, 168], [0, 5], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Impact shakes on whistle red-X slam (f55) and brass plug lock-on (f104)
  const sh1 = calcShake(frame, 55, 8, 9);
  const sh2 = calcShake(frame, 104, 6, 5);
  const camX = driftPanX + sh1.x + sh2.x;
  const camY = sh1.y + sh2.y;

  // Energetic pressure cooker rumble right from Frame 0
  const vibX = Math.sin(frame * 2.7) * 2.2 + Math.cos(frame * 4.5) * 1.1;
  const vibY = Math.cos(frame * 3.1) * 1.4;
  const vibRot = Math.sin(frame * 2.4) * 0.36;

  // White kinetic flash on whistle X snap (f55) and gold flash on plug reveal (f104)
  const whiteFlash =
    frame >= 55 && frame <= 60
      ? interpolate(frame, [55, 57, 60], [0, 0.24, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })
      : 0;
  const goldFlash =
    frame >= 103 && frame <= 111
      ? interpolate(frame, [103, 105, 111], [0, 0.20, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })
      : 0;

  // Whistle red X slams sharply on "सीटी नहीं"
  const crossRel = frame - 55;
  const showCross = frame >= 55 && frame <= 104;
  const crossSpring = spring({
    frame: Math.max(0, crossRel),
    fps,
    config: { damping: 10, stiffness: 320, mass: 0.42 },
  });
  const crossFade = interpolate(frame, [95, 104], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Expanding shock ring behind whistle X
  const xRipple = interpolate(crossRel, [0, 18], [0.5, 2.2], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const xRippleOp = interpolate(crossRel, [0, 4, 18], [0, 0.65, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Gold spotlight locks tightly onto safety plug (f98+)
  const ringRel = frame - 98;
  const showRing = frame >= 98;
  const ringSpring = spring({
    frame: Math.max(0, ringRel),
    fps,
    config: { damping: 12, stiffness: 240, mass: 0.5 },
  });
  const ringPulse = 1 + 0.08 * Math.sin(Math.max(0, ringRel) * 0.34);
  const spotBlend = interpolate(frame, [96, 114], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Subtle gas burner bounce glow beneath cooker base
  const burnerGlow = 0.36 + 0.14 * Math.sin(frame * 1.1) + 0.08 * Math.cos(frame * 2.3);

  // Subtle camera-centered transform keeping `focusX, focusY` framed smoothly around center-ish viewport
  const targetViewportX = interpolate(frame, [0, 52, 62, 96, 110], [455, 455, 515, 515, 540], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });
  const targetViewportY = interpolate(frame, [0, 52, 62, 96, 110], [1160, 1130, 1060, 1060, 1090], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });
  const tx = targetViewportX - focusX + camX;
  const ty = targetViewportY - focusY + camY;

  return (
    <DioramaStage
      world="reality"
      cameraBreath={false}
      zoomRange={[1.0, 1.0]}
      showSunbeams
      showDustMotes
      vignetteIntensity={0.22}
      seed="cooker-hookv2-b1"
    >
      <AbsoluteFill
        style={{
          transform: `translate(${tx.toFixed(2)}px, ${ty.toFixed(2)}px) scale(${zoom.toFixed(4)})`,
          transformOrigin: `${focusX.toFixed(1)}px ${focusY.toFixed(1)}px`,
          filter: whipExitBlur > 0.2 ? `blur(${whipExitBlur.toFixed(2)}px)` : undefined,
        }}
      >
        {/* Flipped sunlit kitchen plate so lit blue flame sits squarely under the pot */}
        <Img
          src={staticFile("cooker-safety-plug/bg_kitchen_stove.png")}
          style={{
            position: "absolute",
            left: -10,
            top: -80,
            width: 1285,
            height: 2284,
            objectFit: "cover",
            transform: "scaleX(-1)",
            userSelect: "none",
          }}
        />

        {/* Dynamic gas burner flame glow under pot base */}
        <div
          style={{
            position: "absolute",
            left: POT_CENTER_X - 210,
            top: 1418,
            width: 420,
            height: 82,
            borderRadius: "50%",
            background:
              "radial-gradient(ellipse at center, rgba(64, 188, 255, 0.78) 0%, rgba(255, 165, 65, 0.24) 52%, transparent 78%)",
            opacity: burnerGlow + 0.14,
            filter: "blur(7px)",
            zIndex: 18,
          }}
        />

        {/* Grounded contact shadow on grate */}
        <div
          style={{
            position: "absolute",
            left: POT_CENTER_X - 245,
            top: 1416,
            width: 490,
            height: 54,
            borderRadius: "50%",
            background: "rgba(0, 0, 0, 0.68)",
            filter: "blur(12px)",
            transform: `scaleX(${(1 + vibX * 0.015).toFixed(4)})`,
            zIndex: 19,
          }}
        />

        {/* Hero 2K cutout pressure cooker */}
        <PropLayer
          src="cooker-safety-plug/prop_cooker_hero.png"
          x={COOKER_X + vibX}
          y={COOKER_Y + vibY}
          width={COOKER_W}
          height={COOKER_H}
          rotate={vibRot}
          pivot="50% 88%"
          shadow="contact"
          zIndex={22}
        />

        {/* Brisk rising pressurized steam puffs */}
        <AbsoluteFill style={{ pointerEvents: "none", zIndex: 25 }}>
          {Array.from({ length: 10 }).map((_, i) => {
            const period = 30;
            const prog = ((frame * 1.15 + i * 3.8) % period) / period;
            const sx =
              WHISTLE_X +
              Math.sin(prog * Math.PI * 2 + i * 1.3) * (14 + prog * 46) +
              (random(`v2st-${i}`) - 0.5) * 20;
            const sy = WHISTLE_Y - 34 - prog * 360;
            const sz = 44 + prog * 124;
            const op = Math.sin(prog * Math.PI) * 0.52;
            return (
              <div
                key={i}
                style={{
                  position: "absolute",
                  left: sx - sz * 0.5,
                  top: sy - sz * 0.5,
                  width: sz,
                  height: sz,
                  borderRadius: "50%",
                  background:
                    "radial-gradient(circle, rgba(255,255,255,0.92) 0%, rgba(238,246,255,0.38) 46%, transparent 74%)",
                  opacity: op,
                  filter: "blur(8px)",
                }}
              />
            );
          })}
        </AbsoluteFill>

        {/* Spotlight dim focusing hard onto safety plug */}
        {spotBlend > 0.01 && (
          <AbsoluteFill
            style={{
              pointerEvents: "none",
              zIndex: 28,
              opacity: spotBlend * 0.78,
              background: `radial-gradient(circle at ${PLUG_X}px ${PLUG_Y}px, rgba(0,0,0,0) 64px, rgba(8,10,14,0.52) 145px, rgba(4,5,8,0.88) 320px)`,
            }}
          />
        )}

        {/* Whistle red X + expanding ripple */}
        {showCross && (
          <>
            <div
              style={{
                position: "absolute",
                left: WHISTLE_X - 75,
                top: WHISTLE_Y - 75,
                width: 150,
                height: 150,
                borderRadius: "50%",
                border: "7px solid #FF3B30",
                transform: `scale(${xRipple.toFixed(4)})`,
                opacity: xRippleOp * crossFade,
                pointerEvents: "none",
                zIndex: 34,
              }}
            />
            <svg
              width={150}
              height={150}
              viewBox="0 0 150 150"
              style={{
                position: "absolute",
                left: WHISTLE_X - 75,
                top: WHISTLE_Y - 75,
                transform: `scale(${interpolate(crossSpring, [0, 1], [1.75, 1.0]).toFixed(4)}) rotate(${interpolate(crossSpring, [0, 1], [-18, 0]).toFixed(2)}deg)`,
                opacity: crossFade,
                filter:
                  "drop-shadow(0 8px 18px rgba(0,0,0,0.8)) drop-shadow(0 0 22px rgba(255,42,42,0.85))",
                pointerEvents: "none",
                zIndex: 35,
              }}
            >
              <circle
                cx="75"
                cy="75"
                r="58"
                fill="rgba(220, 38, 38, 0.22)"
                stroke="#FF2A2A"
                strokeWidth="10"
              />
              <path
                d="M46 46 L104 104 M104 46 L46 104"
                stroke="#1A0505"
                strokeWidth="22"
                strokeLinecap="round"
              />
              <path
                d="M46 46 L104 104 M104 46 L46 104"
                stroke="#FF2A2A"
                strokeWidth="13"
                strokeLinecap="round"
              />
            </svg>
          </>
        )}

        {/* Dual golden spotlight lock ring on tiny metallic safety plug */}
        {showRing && (
          <div
            style={{
              position: "absolute",
              left: PLUG_X - 76,
              top: PLUG_Y - 76,
              width: 152,
              height: 152,
              transform: `scale(${(interpolate(ringSpring, [0, 1], [1.85, 1.0]) * ringPulse).toFixed(4)})`,
              pointerEvents: "none",
              zIndex: 36,
            }}
          >
            <svg width={152} height={152} viewBox="0 0 152 152">
              <defs>
                <filter id="v2-plug-glow" x="-45%" y="-45%" width="190%" height="190%">
                  <feGaussianBlur stdDeviation="5" result="b" />
                  <feMerge>
                    <feMergeNode in="b" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              </defs>
              <circle
                cx="76"
                cy="76"
                r="49"
                fill="rgba(250, 204, 21, 0.14)"
                stroke="#FFD700"
                strokeWidth="7"
                filter="url(#v2-plug-glow)"
              />
              <circle
                cx="76"
                cy="76"
                r="63"
                fill="none"
                stroke="#FEF08A"
                strokeWidth="3.5"
                strokeDasharray="11 9"
                transform={`rotate(${(ringRel * 2.8).toFixed(1)} 76 76)`}
                opacity="0.95"
              />
            </svg>
          </div>
        )}
      </AbsoluteFill>

      {/* Brief impact flashes */}
      {whiteFlash > 0.005 && (
        <AbsoluteFill style={{ backgroundColor: "#FFFFFF", opacity: whiteFlash, pointerEvents: "none", zIndex: 57 }} />
      )}
      {goldFlash > 0.005 && (
        <AbsoluteFill style={{ backgroundColor: "#FFE066", opacity: goldFlash, pointerEvents: "none", zIndex: 57 }} />
      )}

      {/* Punchy instant Frame-0 headline with slight elastic settle */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          transform: `scale(${interpolate(frame, [0, 8], [1.07, 1.0], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: Easing.out(Easing.cubic),
          }).toFixed(4)})`,
          transformOrigin: "64px 110px",
          pointerEvents: "none",
          zIndex: 80,
        }}
      >
        <KineticHeadline
          topText="NOT THE WHISTLE"
          bottomText="THIS PLUG SAVES YOU"
          accent="orange"
          startFrame={-8}
          topPx={110}
          leftPx={64}
        />
      </div>
    </DioramaStage>
  );
};

/** Beat 2 (f168..301, local f0..133): Whip entry -> ₹20 note snap-pan -> heavy fake plug slam -> crash zoom & shield crack */
const HookV2MustardBeat: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Dynamic camera choreography across tabletop:
  // 0..6    : crisp whip-in from right (+130 -> +60px)
  // 6..26   : tight zoom focused left on ₹20 note (1.28) then fast pan right toward fake plug slam!
  // 26..72  : holds punchy 1.18 framing gliding smoothly back to center
  // 72..133 : fast pull-snap & steady push-in on cracked red shield + both grounded props!
  const entryBlur = interpolate(frame, [0, 5], [5, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const panX = interpolate(frame, [0, 7, 18, 32, 74, 133], [140, 90, -78, 0, 8, -10], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });
  const panY = interpolate(frame, [0, 18, 32, 74, 92, 133], [-20, -68, -42, 0, -14, -6], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });
  const zoom = interpolate(frame, [0, 14, 24, 68, 86, 133], [1.28, 1.32, 1.24, 1.04, 1.14, 1.08], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });

  // Heavy slam shake when fake plug lands (f16) & violent fracture shake on shield crack (f79)
  const shPlug = calcShake(frame, 16, 10, 13);
  const shShield = calcShake(frame, 79, 10, 14);
  const camX = panX + shPlug.x + shShield.x;
  const camY = panY + shPlug.y + shShield.y;

  // Dust ring + tiny dust motes bursting outward on plug landing
  const dustRel = frame - 15;
  const showDust = dustRel >= 0 && dustRel <= 22;
  const dustScale = interpolate(dustRel, [0, 22], [0.45, 1.85], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const dustOp = interpolate(dustRel, [0, 3, 22], [0, 0.72, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Red cracked shield slams at local frame 79 (~8.23s)
  const shieldRel = frame - 79;
  const showShield = frame >= 79;
  const shieldPop = spring({
    frame: Math.max(0, shieldRel),
    fps,
    config: { damping: 10, stiffness: 300, mass: 0.45 },
  });
  const crackP = interpolate(shieldRel, [4, 13], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const impactFlash =
    shieldRel >= 0 && shieldRel <= 8
      ? interpolate(shieldRel, [0, 2, 8], [0, 0.30, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })
      : 0;
  const redVignette =
    shieldRel >= 0
      ? interpolate(shieldRel, [0, 6, 30, 54], [0, 0.34, 0.14, 0.22], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : 0;

  return (
    <DioramaStage
      world="mustard"
      cameraBreath={false}
      zoomRange={[1.0, 1.0]}
      showSunbeams
      showDustMotes
      showPaperFold={false}
      vignetteIntensity={0.28}
      seed="cooker-hookv2-b2"
    >
      <AbsoluteFill
        style={{
          transform: `translate(${camX.toFixed(2)}px, ${camY.toFixed(2)}px) scale(${zoom.toFixed(4)})`,
          transformOrigin: "510px 1040px",
          filter: entryBlur > 0.2 ? `blur(${entryBlur.toFixed(2)}px)` : undefined,
        }}
      >
        {/* High-horizon mustard tabletop plate (horizon sits at ~55% height / y=1058px, wood extends cleanly to bottom) */}
        <Img
          src={staticFile("cooker-safety-plug/bg_mustard_table_high.png")}
          style={{
            position: "absolute",
            left: -82,
            top: -158,
            width: 1244,
            height: 2212,
            objectFit: "cover",
            userSelect: "none",
          }}
        />

        {/* Expanding wood-dust shock ring & flying specks under fake plug impact */}
        {showDust && (
          <>
            <div
              style={{
                position: "absolute",
                left: 695 - 220,
                top: 1272 - 38,
                width: 440,
                height: 76,
                borderRadius: "50%",
                border: "7px solid rgba(255, 232, 180, 0.72)",
                boxShadow: "0 0 28px rgba(255, 200, 95, 0.45)",
                transform: `scale(${dustScale.toFixed(4)})`,
                opacity: dustOp,
                pointerEvents: "none",
                zIndex: 21,
              }}
            />
            {Array.from({ length: 12 }).map((_, i) => {
              const ang = (i / 12) * Math.PI * 2 + random(`v2pa-${i}`) * 0.4;
              const dist = interpolate(dustRel, [0, 22], [20, 170 + random(`v2pd-${i}`) * 140], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
                easing: Easing.out(Easing.cubic),
              });
              const dy = Math.sin(ang) * dist * 0.35 - Math.sin((dustRel / 22) * Math.PI) * (25 + random(`v2py-${i}`) * 55);
              const px = 695 + Math.cos(ang) * dist;
              const py = 1280 + dy;
              const sz = 6 + random(`v2ps-${i}`) * 9;
              return (
                <div
                  key={i}
                  style={{
                    position: "absolute",
                    left: px,
                    top: py,
                    width: sz,
                    height: sz,
                    borderRadius: "50%",
                    backgroundColor: "rgba(255, 232, 178, 0.78)",
                    opacity: dustOp,
                    filter: "blur(1px)",
                    zIndex: 27,
                  }}
                />
              );
            })}
          </>
        )}

        {/* Grounded contact shadows on wooden tabletop (all strictly inside y <= 1350 safe zone) */}
        <div
          style={{
            position: "absolute",
            left: 340 - 235,
            top: 1264,
            width: 470,
            height: 46,
            borderRadius: "50%",
            background: "rgba(35, 18, 5, 0.58)",
            filter: "blur(11px)",
            opacity: interpolate(frame, [1, 8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
            zIndex: 20,
          }}
        />
        <div
          style={{
            position: "absolute",
            left: 695 - 170,
            top: 1272,
            width: 340,
            height: 56,
            borderRadius: "50%",
            background: "rgba(22, 10, 2, 0.72)",
            filter: "blur(12px)",
            opacity: interpolate(frame, [8, 16], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
            zIndex: 20,
          }}
        />

        {/* ₹20 note snapping in sharply onto wood table (safe zone: x=83..597, y=1063..1287) */}
        <PropLayer
          src="cooker-safety-plug/prop_20_rupee.png"
          x={340}
          y={1175}
          width={515}
          height={224}
          rotate={interpolate(frame, [0, 10], [-14, -5], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: Easing.out(Easing.cubic),
          })}
          pivot="center center"
          shadow="contact"
          entrance="drop"
          delayFrames={1}
          zIndex={24}
        />

        {/* Heavy fake local safety plug slamming hard onto wood table (safe zone: x=488..902, y=912..1308) */}
        <PropLayer
          src="cooker-safety-plug/prop_fake_plug.png"
          x={695}
          y={1110}
          width={415}
          height={396}
          rotate={interpolate(frame, [8, 17], [12, 3], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: Easing.out(Easing.cubic),
          })}
          pivot="50% 88%"
          shadow="deep"
          entrance="drop"
          delayFrames={8}
          zIndex={26}
        />

        {/* Cracked red warning shield UI overlay closed tightly above props (zero empty middle gap) */}
        {showShield && (
          <div
            style={{
              position: "absolute",
              left: 500 - 150,
              top: 495,
              width: 300,
              height: 334,
              transform: `scale(${interpolate(shieldPop, [0, 1], [1.7, 1.0]).toFixed(4)})`,
              filter:
                "drop-shadow(0 20px 38px rgba(0,0,0,0.7)) drop-shadow(0 0 34px rgba(239,68,68,0.68))",
              pointerEvents: "none",
              zIndex: 38,
            }}
          >
            <svg width={300} height={334} viewBox="0 0 260 290">
              <g
                transform={`translate(${(-crackP * 18).toFixed(2)}, ${(crackP * 4).toFixed(2)}) rotate(${(-crackP * 9).toFixed(2)} 130 145)`}
              >
                <path
                  d="M130 16 L36 52 L36 138 C36 205 78 248 130 274 L122 198 L142 152 L118 104 L134 64 Z"
                  fill="rgba(220, 38, 38, 0.92)"
                  stroke="#FEE2E2"
                  strokeWidth="8"
                  strokeLinejoin="round"
                />
              </g>
              <g
                transform={`translate(${(crackP * 18).toFixed(2)}, ${(crackP * 6).toFixed(2)}) rotate(${(crackP * 9).toFixed(2)} 130 145)`}
              >
                <path
                  d="M130 16 L134 64 L118 104 L142 152 L122 198 L130 274 C182 248 224 205 224 138 L224 52 Z"
                  fill="rgba(185, 28, 28, 0.94)"
                  stroke="#FEE2E2"
                  strokeWidth="8"
                  strokeLinejoin="round"
                />
              </g>
              {crackP > 0.05 && (
                <path
                  d="M130 18 L134 64 L118 104 L142 152 L122 198 L130 272"
                  fill="none"
                  stroke="#FFFFFF"
                  strokeWidth="7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  opacity={crackP}
                />
              )}
            </svg>
          </div>
        )}
      </AbsoluteFill>

      {impactFlash > 0.005 && (
        <AbsoluteFill style={{ backgroundColor: "#FFE4E6", opacity: impactFlash, pointerEvents: "none", zIndex: 57 }} />
      )}
      {redVignette > 0.005 && (
        <AbsoluteFill
          style={{
            pointerEvents: "none",
            zIndex: 58,
            background: "radial-gradient(circle at 50% 48%, rgba(239,68,68,0) 34%, rgba(220,38,38,0.88) 100%)",
            opacity: redVignette,
          }}
        />
      )}

      <KineticHeadline
        topText="₹20 MISTAKE"
        bottomText="ZERO SAFETY"
        accent="red"
        startFrame={-6}
        topPx={110}
        leftPx={64}
      />
    </DioramaStage>
  );
};

/**
 * 00_hook_v2 — High-energy kinetic comparison variant (faster whip-zooms, pans, shakes & bursts).
 * `Hook.tsx` (v1) remains completely untouched for side-by-side comparison.
 */
export const Hook: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: "#06070A" }}>
      <Sequence from={0} durationInFrames={168}>
        <HookV2KitchenBeat />
      </Sequence>
      <Sequence from={168} durationInFrames={133}>
        <HookV2MustardBeat />
      </Sequence>
    </AbsoluteFill>
  );
};
