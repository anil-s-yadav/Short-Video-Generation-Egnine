import React from "react";
import { Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { antonFont, bebasFont, courierFont, eliteFont, montserratFont } from "./fonts";
import { HalftoneFilter } from "./HalftoneFilter";

/**
 * 1. Layered Torn Green/Gold Currency Bills Fanning Out
 */
export const MoneyBillCutout: React.FC<{
  rotate?: number;
  x?: number;
  y?: number;
  scale?: number;
  delay?: number;
}> = ({ rotate = -12, x = 0, y = 0, scale = 1, delay = 0 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const rel = frame - delay;
  if (rel < 0) return null;

  const pop = spring({
    frame: rel,
    fps,
    config: { damping: 12, stiffness: 190, mass: 0.7 },
  });

  const s = interpolate(pop, [0, 1], [0.4, scale]);
  const r = interpolate(pop, [0, 1], [rotate * 1.8, rotate]);

  return (
    <div
      style={{
        position: "relative",
        width: 320,
        height: 148,
        translate: `${x}px ${y}px`,
        scale: s,
        rotate: `${r}deg`,
        filter: "drop-shadow(0 16px 20px rgba(0,0,0,0.8))",
      }}
    >
      {/* White torn paper backing */}
      <div
        style={{
          position: "absolute",
          inset: -10,
          backgroundColor: "#EFE6D5",
          clipPath:
            "polygon(1% 4%, 22% 0%, 50% 3%, 78% 0%, 99% 3%, 98% 38%, 100% 66%, 98% 97%, 75% 100%, 49% 96%, 19% 100%, 2% 96%, 0% 60%, 3% 28%)",
        }}
      />
      {/* Currency face SVG */}
      <svg
        width="320"
        height="148"
        viewBox="0 0 320 148"
        style={{ position: "relative", zIndex: 2 }}
      >
        <rect x="0" y="0" width="320" height="148" rx="6" fill="#065F46" />
        <rect
          x="10"
          y="10"
          width="300"
          height="128"
          rx="4"
          fill="#10B981"
          fillOpacity="0.24"
          stroke="#F59E0B"
          strokeWidth="3"
          strokeDasharray="8 4"
        />
        <circle cx="160" cy="74" r="46" fill="#0D0D10" fillOpacity="0.45" stroke="#F59E0B" strokeWidth="2.5" />
        <text
          x="160"
          y="91"
          textAnchor="middle"
          fill="#F59E0B"
          fontFamily={antonFont}
          fontSize="52"
        >
          $100
        </text>
        <text
          x="32"
          y="40"
          fill="#EFE6D5"
          fontFamily={antonFont}
          fontSize="26"
        >
          $100
        </text>
        <text
          x="288"
          y="128"
          textAnchor="end"
          fill="#EFE6D5"
          fontFamily={antonFont}
          fontSize="26"
        >
          $100
        </text>
      </svg>
    </div>
  );
};

/**
 * 2. Stylized Paper-Cutout Hooded Doctor Doom Metallic Mask
 * Supports splitProgress (0 = sealed shut, 1 = torn apart down center to reveal trailer)
 */
export const DoomMaskCutout: React.FC<{
  size?: number;
  glowingEyes?: boolean;
  splitProgress?: number;
  withPaperHalo?: boolean;
}> = ({
  size = 420,
  glowingEyes = true,
  splitProgress = 0,
  withPaperHalo = true,
}) => {
  const halfOffset = splitProgress * 310;
  const halfRot = splitProgress * 14;
  const opacity = 1 - Math.max(0, (splitProgress - 0.7) / 0.3);

  const renderHalf = (side: "left" | "right") => {
    const isLeft = side === "left";
    const tx = isLeft ? -halfOffset : halfOffset;
    const rot = isLeft ? -halfRot : halfRot;
    const clipId = isLeft ? "doomClipLeft" : "doomClipRight";

    return (
      <div
        style={{
          position: "absolute",
          inset: 0,
          translate: `${tx}px 0px`,
          rotate: `${rot}deg`,
          opacity,
          filter: "drop-shadow(0 22px 30px rgba(0,0,0,0.9))",
        }}
      >
        <svg width={size} height={size * 1.15} viewBox="0 0 400 460">
          <defs>
            <clipPath id={clipId}>
              {isLeft ? (
                <polygon points="0,0 202,0 194,85 207,170 195,260 206,350 196,460 0,460" />
              ) : (
                <polygon points="202,0 400,0 400,460 196,460 206,350 195,260 207,170 194,85" />
              )}
            </clipPath>
            <linearGradient id="steelGrad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#E2E8F0" />
              <stop offset="35%" stopColor="#94A3B8" />
              <stop offset="70%" stopColor="#475569" />
              <stop offset="100%" stopColor="#1E293B" />
            </linearGradient>
            <linearGradient id="hoodGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#065F46" />
              <stop offset="55%" stopColor="#064E3B" />
              <stop offset="100%" stopColor="#022C22" />
            </linearGradient>
          </defs>

          <g clipPath={`url(#${clipId})`}>
            {/* Outer Torn Paper Halo */}
            {withPaperHalo && (
              <path
                d="M200 10 L265 26 L340 84 L384 210 L366 365 L282 442 L200 452 L118 442 L34 365 L16 210 L60 84 L135 26 Z"
                fill="#EFE6D5"
                stroke="#0D0D10"
                strokeWidth="4"
              />
            )}

            {/* Emerald Cloak Hood */}
            <path
              d="M200 24 C108 24 44 102 42 238 L52 390 L135 436 L265 436 L348 390 L358 238 C356 102 292 24 200 24 Z"
              fill="url(#hoodGrad)"
              stroke="#0D0D10"
              strokeWidth="6"
            />
            {/* Inner Hood Shadow */}
            <path
              d="M200 54 C132 54 88 124 88 228 C88 332 134 398 200 398 C266 398 312 332 312 228 C312 124 268 54 200 54 Z"
              fill="#0D0D10"
            />

            {/* Metallic Faceplate Silhouette */}
            <path
              d="M200 72 L274 104 L288 222 L256 350 L200 388 L144 350 L112 222 L126 104 Z"
              fill="url(#steelGrad)"
              stroke="#0D0D10"
              strokeWidth="5"
            />
            {/* Forehead & Brow Armor Ridge */}
            <path
              d="M124 148 L200 174 L276 148 L266 112 L200 84 L134 112 Z"
              fill="#CBD5E1"
              fillOpacity="0.45"
              stroke="#0D0D10"
              strokeWidth="4"
            />
            {/* Nose Bridge Plate */}
            <polygon
              points="186,162 214,162 220,258 180,258"
              fill="#64748B"
              stroke="#0D0D10"
              strokeWidth="3.5"
            />
            {/* Cheek Rivets */}
            <circle cx="136" cy="134" r="5" fill="#1E293B" />
            <circle cx="264" cy="134" r="5" fill="#1E293B" />
            <circle cx="130" cy="240" r="5" fill="#1E293B" />
            <circle cx="270" cy="240" r="5" fill="#1E293B" />
            <circle cx="152" cy="336" r="5" fill="#1E293B" />
            <circle cx="248" cy="336" r="5" fill="#1E293B" />

            {/* Dark Eye Slits */}
            <polygon points="134,178 184,192 178,214 136,204" fill="#0D0D10" />
            <polygon points="266,178 216,192 222,214 264,204" fill="#0D0D10" />

            {/* Glowing Emerald Eyes */}
            {glowingEyes && (
              <>
                <ellipse cx="160" cy="196" rx="14" ry="6" fill="#10B981" />
                <ellipse cx="160" cy="196" rx="7" ry="3" fill="#A7F3D0" />
                <ellipse cx="240" cy="196" rx="14" ry="6" fill="#10B981" />
                <ellipse cx="240" cy="196" rx="7" ry="3" fill="#A7F3D0" />
              </>
            )}

            {/* Grim Mouth Grille */}
            <rect x="164" y="284" width="72" height="36" rx="5" fill="#0D0D10" stroke="#334155" strokeWidth="3" />
            <line x1="176" y1="284" x2="176" y2="320" stroke="#475569" strokeWidth="3.5" />
            <line x1="192" y1="284" x2="192" y2="320" stroke="#475569" strokeWidth="3.5" />
            <line x1="208" y1="284" x2="208" y2="320" stroke="#475569" strokeWidth="3.5" />
            <line x1="224" y1="284" x2="224" y2="320" stroke="#475569" strokeWidth="3.5" />
          </g>
        </svg>
      </div>
    );
  };

  return (
    <div style={{ position: "relative", width: size, height: size * 1.15 }}>
      {renderHalf("left")}
      {renderHalf("right")}
    </div>
  );
};

/**
 * 3. Stylized Crimson & Gold Iron Man Helmet Cutout (Scene 5)
 */
export const IronManHelmetCutout: React.FC<{ size?: number }> = ({ size = 340 }) => {
  return (
    <div
      style={{
        position: "relative",
        width: size,
        height: size * 1.12,
        filter: "drop-shadow(0 18px 26px rgba(0,0,0,0.88))",
      }}
    >
      <svg width={size} height={size * 1.12} viewBox="0 0 340 380">
        {/* Torn Paper Halo */}
        <path
          d="M170 12 L254 44 L310 156 L278 308 L216 364 L170 370 L124 364 L62 308 L30 156 L86 44 Z"
          fill="#EFE6D5"
          stroke="#0D0D10"
          strokeWidth="4"
        />
        {/* Crimson Shell */}
        <path
          d="M170 28 C102 28 56 84 56 172 L76 286 L132 346 L208 346 L264 286 L284 172 C284 84 238 28 170 28 Z"
          fill="#E11D48"
          stroke="#0D0D10"
          strokeWidth="6"
        />
        {/* Gold Faceplate */}
        <path
          d="M114 82 L154 88 L160 116 L180 116 L186 88 L226 82 L248 166 L224 274 L196 318 L144 318 L116 274 L92 166 Z"
          fill="#F59E0B"
          stroke="#0D0D10"
          strokeWidth="5"
        />
        {/* Glowing Eye Slits */}
        <polygon points="108,166 154,178 148,194 112,184" fill="#FFFFFF" stroke="#0D0D10" strokeWidth="3" />
        <polygon points="232,166 186,178 192,194 228,184" fill="#FFFFFF" stroke="#0D0D10" strokeWidth="3" />
        {/* Jaw Accent */}
        <path d="M138 274 L202 274 L190 296 L150 296 Z" fill="#9F1239" stroke="#0D0D10" strokeWidth="4" />
      </svg>
    </div>
  );
};

/**
 * 4. Vintage Breaking-News Newspaper Clipping (Scene 3) with animated highlighter sweep
 */
export const NewspaperClipping: React.FC<{
  delay?: number;
  highlightDelay?: number;
}> = ({ delay = 0, highlightDelay = 28 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const rel = frame - delay;
  if (rel < 0) return null;

  const slide = spring({
    frame: rel,
    fps,
    config: { damping: 14, stiffness: 150 },
  });

  const translateX = interpolate(slide, [0, 1], [680, 0]);
  const highlightPct = interpolate(
    frame,
    [highlightDelay, highlightDelay + Math.round(0.45 * fps)],
    [0, 100],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  return (
    <div
      style={{
        position: "relative",
        width: 820,
        backgroundColor: "#EFE6D5",
        padding: "24px 28px 28px 28px",
        translate: `${translateX}px 0px`,
        rotate: "2.2deg",
        clipPath:
          "polygon(0% 1%, 14% 0%, 36% 2%, 62% 0%, 88% 2%, 100% 0%, 99% 40%, 100% 74%, 99% 99%, 74% 98%, 48% 100%, 20% 98%, 0% 100%, 1% 62%)",
        filter: "drop-shadow(0 22px 28px rgba(0,0,0,0.9))",
        border: "2px solid #0D0D10",
      }}
    >
      {/* Top Beige Tape */}
      <div
        style={{
          position: "absolute",
          top: -12,
          left: 34,
          width: 120,
          height: 30,
          backgroundColor: "#D6C29F",
          opacity: 0.9,
          rotate: "-18deg",
        }}
      />

      {/* Newspaper Masthead */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          borderBottom: "4px solid #0D0D10",
          paddingBottom: 8,
          marginBottom: 14,
        }}
      >
        <span
          style={{
            fontFamily: antonFont,
            fontSize: 36,
            letterSpacing: "3px",
            color: "#0D0D10",
          }}
        >
          EMPIRE REPORT // EXCLUSIVE
        </span>
        <span
          style={{
            fontFamily: courierFont,
            fontWeight: 700,
            fontSize: 18,
            backgroundColor: "#E11D48",
            color: "#FFFFFF",
            padding: "4px 10px",
          }}
        >
          BREAKING
        </span>
      </div>

      {/* Content Row: Halftone Chris Evans Cutout + Headline Quote */}
      <div style={{ display: "flex", gap: 22, alignItems: "center" }}>
        {/* Halftone Chris Evans Portrait */}
        <div
          style={{
            position: "relative",
            width: 190,
            height: 220,
            flexShrink: 0,
            border: "3px solid #0D0D10",
            backgroundColor: "#0D0D10",
            overflow: "hidden",
          }}
        >
          <Img
            src={staticFile("doom-mask/chris-evans.jpg")}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              objectPosition: "75% 15%",
              filter: "grayscale(0.35) contrast(1.25)",
            }}
          />
          <HalftoneFilter dotSize={1.5} spacing={6} opacity={0.28} tint="warm" />
          <div
            style={{
              position: "absolute",
              bottom: 0,
              left: 0,
              right: 0,
              backgroundColor: "#0D0D10",
              color: "#EFE6D5",
              fontFamily: courierFont,
              fontWeight: 700,
              fontSize: 15,
              textAlign: "center",
              padding: "3px 4px",
              zIndex: 8,
            }}
          >
            CHRIS EVANS CONFIRMS
          </div>
        </div>

        {/* Quote & Animated Yellow Marker Sweep */}
        <div style={{ flex: 1 }}>
          <div
            style={{
              fontFamily: eliteFont,
              fontSize: 23,
              color: "#334155",
              marginBottom: 8,
            }}
          >
            &ldquo;RDJ as Victor Von Doom wears the metal...&rdquo;
          </div>

          <div
            style={{
              position: "relative",
              display: "inline-block",
              padding: "6px 12px",
            }}
          >
            {/* Animated Highlighter Marker Brush behind text */}
            <div
              style={{
                position: "absolute",
                top: 2,
                bottom: 2,
                left: 0,
                width: `${highlightPct}%`,
                backgroundColor: "#F59E0B",
                rotate: "-0.8deg",
                zIndex: 1,
              }}
            />
            <span
              style={{
                position: "relative",
                fontFamily: antonFont,
                fontSize: 48,
                lineHeight: 1.05,
                color: "#0D0D10",
                letterSpacing: "1px",
                zIndex: 2,
              }}
            >
              &ldquo;MASK THE WHOLE TIME&rdquo;
            </span>
          </div>

          <div
            style={{
              fontFamily: montserratFont,
              fontWeight: 800,
              fontSize: 18,
              color: "#475569",
              marginTop: 10,
              letterSpacing: "1px",
              textTransform: "uppercase",
            }}
          >
            NO FACE REVEAL IN DOOMSDAY FILM
          </div>
        </div>
      </div>
    </div>
  );
};

/**
 * 5. Confidential Case File Folder snapping open -> 03 GENIUS REASONS (Scene 4)
 */
export const ConfidentialFolderCutout: React.FC<{ openFrame?: number }> = ({
  openFrame = 42,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const enter = spring({
    frame,
    fps,
    config: { damping: 12, stiffness: 190 },
  });
  const openSpring = spring({
    frame: frame - openFrame,
    fps,
    config: { damping: 11, stiffness: 170 },
  });

  const isOpen = frame >= openFrame;
  const folderScale = interpolate(enter, [0, 1], [0.55, 1]);
  const coverLift = isOpen ? interpolate(openSpring, [0, 1], [0, -320]) : 0;
  const coverOpacity = isOpen ? interpolate(openSpring, [0, 0.45], [1, 0], { extrapolateRight: "clamp" }) : 1;
  const numScale = isOpen ? interpolate(openSpring, [0, 1], [0.3, 1.05]) : 0;

  return (
    <div
      style={{
        position: "relative",
        width: 780,
        height: 540,
        scale: folderScale,
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
      }}
    >
      {/* Back Folder Base */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundColor: "#27221B",
          border: "5px solid #D6C29F",
          borderRadius: "10px 24px 12px 12px",
          boxShadow: "0 26px 45px rgba(0,0,0,0.92)",
        }}
      >
        {/* Folder Index Tab */}
        <div
          style={{
            position: "absolute",
            top: -42,
            left: 28,
            width: 280,
            height: 42,
            backgroundColor: "#27221B",
            border: "5px solid #D6C29F",
            borderBottom: "none",
            borderRadius: "10px 10px 0 0",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <span
            style={{
              fontFamily: courierFont,
              fontWeight: 700,
              fontSize: 22,
              color: "#F59E0B",
              letterSpacing: "2px",
            }}
          >
            CASE // MARVEL-03
          </span>
        </div>
      </div>

      {/* Inside Document Sheet Revealed on Open */}
      <div
        style={{
          position: "relative",
          width: 710,
          height: 460,
          backgroundColor: "#EFE6D5",
          clipPath:
            "polygon(0% 1%, 20% 0%, 50% 2%, 80% 0%, 100% 1%, 99% 50%, 100% 99%, 75% 98%, 50% 100%, 25% 98%, 0% 100%, 1% 50%)",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          boxShadow: "inset 0 0 40px rgba(13,13,16,0.18)",
          zIndex: 4,
        }}
      >
        <div
          style={{
            fontFamily: courierFont,
            fontWeight: 700,
            fontSize: 26,
            color: "#E11D48",
            letterSpacing: "4px",
            marginBottom: 8,
          }}
        >
          CLASSIFIED ANALYSIS
        </div>
        <div
          style={{
            scale: numScale,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
          }}
        >
          <div
            style={{
              fontFamily: antonFont,
              fontSize: 210,
              lineHeight: 0.88,
              color: "#F59E0B",
              WebkitTextStroke: "8px #0D0D10",
              paintOrder: "stroke fill",
              textShadow: "8px 10px 0px #0D0D10",
            }}
          >
            03
          </div>
          <div
            style={{
              marginTop: 12,
              backgroundColor: "#0D0D10",
              padding: "10px 36px",
              rotate: "-1.5deg",
            }}
          >
            <span
              style={{
                fontFamily: antonFont,
                fontSize: 54,
                letterSpacing: "4px",
                color: "#FFFFFF",
              }}
            >
              GENIUS REASONS
            </span>
          </div>
        </div>
      </div>

      {/* Front Manila Flap Cover (Flies away when folder rips open) */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundColor: "#B69B74",
          border: "5px solid #0D0D10",
          borderRadius: 12,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          translate: `0px ${coverLift}px`,
          opacity: coverOpacity,
          zIndex: 10,
          boxShadow: "0 20px 40px rgba(0,0,0,0.8)",
        }}
      >
        <div
          style={{
            border: "8px solid #E11D48",
            padding: "14px 40px",
            rotate: "-8deg",
            backgroundColor: "rgba(239,230,213,0.9)",
          }}
        >
          <span
            style={{
              fontFamily: antonFont,
              fontSize: 64,
              color: "#E11D48",
              letterSpacing: "5px",
            }}
          >
            TOP SECRET
          </span>
        </div>
        <div
          style={{
            fontFamily: courierFont,
            fontWeight: 700,
            fontSize: 28,
            color: "#0D0D10",
            marginTop: 24,
            letterSpacing: "2px",
          }}
        >
          WHY HIDE RDJ&apos;S FACE?
        </div>
      </div>
    </div>
  );
};

/**
 * 6. Heavy Metallic SVG Paper-Cutout Padlock (Scene 7)
 */
export const PadlockCutout: React.FC<{
  size?: number;
  snapProgress?: number; // 0 = open slightly, 1 = slammed locked shut
}> = ({ size = 270, snapProgress = 1 }) => {
  const shackleDrop = interpolate(snapProgress, [0, 1], [-36, 0]);
  return (
    <div
      style={{
        width: size,
        height: size * 1.18,
        filter: "drop-shadow(0 18px 28px rgba(0,0,0,0.92))",
      }}
    >
      <svg width={size} height={size * 1.18} viewBox="0 0 260 308">
        <defs>
          <linearGradient id="lockBody" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#94A3B8" />
            <stop offset="45%" stopColor="#475569" />
            <stop offset="100%" stopColor="#1E293B" />
          </linearGradient>
          <linearGradient id="shackleGrad" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#64748B" />
            <stop offset="50%" stopColor="#F8FAFC" />
            <stop offset="100%" stopColor="#475569" />
          </linearGradient>
        </defs>

        {/* Thick Torn White Paper Backing Cutout */}
        <path
          d="M130 8 L194 22 L212 110 L248 134 L242 292 L130 302 L18 292 L12 134 L48 110 L66 22 Z"
          fill="#EFE6D5"
          stroke="#0D0D10"
          strokeWidth="4"
        />

        {/* Animated Heavy Shackle */}
        <g transform={`translate(0, ${shackleDrop})`}>
          <path
            d="M72 138 L72 78 C72 40 188 40 188 78 L188 138"
            fill="none"
            stroke="#0D0D10"
            strokeWidth="36"
            strokeLinecap="round"
          />
          <path
            d="M72 138 L72 78 C72 40 188 40 188 78 L188 138"
            fill="none"
            stroke="url(#shackleGrad)"
            strokeWidth="24"
            strokeLinecap="round"
          />
        </g>

        {/* Heavy Padlock Chassis */}
        <rect
          x="32"
          y="126"
          width="196"
          height="156"
          rx="18"
          fill="url(#lockBody)"
          stroke="#0D0D10"
          strokeWidth="6"
        />
        <rect
          x="46"
          y="140"
          width="168"
          height="128"
          rx="10"
          fill="none"
          stroke="#CBD5E1"
          strokeOpacity="0.35"
          strokeWidth="3"
        />

        {/* Corner Rivets */}
        <circle cx="52" cy="148" r="6" fill="#0D0D10" />
        <circle cx="208" cy="148" r="6" fill="#0D0D10" />
        <circle cx="52" cy="260" r="6" fill="#0D0D10" />
        <circle cx="208" cy="260" r="6" fill="#0D0D10" />

        {/* Glowing Keyhole Emblem */}
        <circle cx="130" cy="194" r="24" fill="#0D0D10" stroke="#F59E0B" strokeWidth="3.5" />
        <circle cx="130" cy="190" r="9" fill="#F59E0B" />
        <polygon points="124,194 136,194 140,226 120,226" fill="#F59E0B" />

        <text
          x="130"
          y="256"
          textAnchor="middle"
          fill="#10B981"
          fontFamily={bebasFont}
          fontSize="24"
          letterSpacing="3"
        >
          SEALED // DOOM
        </text>
      </svg>
    </div>
  );
};

/**
 * 7. Serrated Paper Cinema Ticket Stack (Scene 7)
 */
export const CinemaTicketCutout: React.FC<{
  rotate?: number;
  color?: string;
  accent?: string;
  header?: string;
  main?: string;
  sub?: string;
}> = ({
  rotate = -3,
  color = "#F59E0B",
  accent = "#0D0D10",
  header = "AVENGERS: DOOMSDAY",
  main = "DEC 18",
  sub = "HOUSEFULL // DAY ONE",
}) => {
  return (
    <div
      style={{
        position: "relative",
        width: 580,
        height: 175,
        backgroundColor: color,
        rotate: `${rotate}deg`,
        border: `4px solid ${accent}`,
        clipPath:
          "polygon(0% 0%, 100% 0%, 100% 35%, 96% 50%, 100% 65%, 100% 100%, 0% 100%, 0% 65%, 4% 50%, 0% 35%)",
        display: "flex",
        alignItems: "center",
        padding: "0 40px",
        justifyContent: "space-between",
        boxShadow: "0 18px 30px rgba(0,0,0,0.85)",
      }}
    >
      {/* Left Info */}
      <div style={{ display: "flex", flexDirection: "column" }}>
        <span
          style={{
            fontFamily: courierFont,
            fontWeight: 700,
            fontSize: 20,
            color: accent,
            letterSpacing: "2px",
          }}
        >
          {header}
        </span>
        <span
          style={{
            fontFamily: antonFont,
            fontSize: 64,
            lineHeight: 0.95,
            color: accent,
            letterSpacing: "2px",
          }}
        >
          {main}
        </span>
        <span
          style={{
            fontFamily: bebasFont,
            fontSize: 28,
            color: "#E11D48",
            letterSpacing: "3px",
          }}
        >
          {sub}
        </span>
      </div>

      {/* Perforated Divider + Seat Stub */}
      <div
        style={{
          height: "80%",
          borderLeft: `3px dashed ${accent}`,
          paddingLeft: 24,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        <span
          style={{
            fontFamily: bebasFont,
            fontSize: 28,
            color: accent,
            letterSpacing: "2px",
          }}
        >
          ADMIT ONE
        </span>
        <span
          style={{
            fontFamily: courierFont,
            fontWeight: 700,
            fontSize: 18,
            color: accent,
          }}
        >
          #001-IMAX
        </span>
      </div>
    </div>
  );
};
