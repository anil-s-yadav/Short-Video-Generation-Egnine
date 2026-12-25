import React from "react";
import { interpolate, useCurrentFrame } from "remotion";

/**
 * Scene 04: Glowing cyan circular airflow loop aligned directly over the X-ray hatchback cabin
 * (rendered inside the scene camera transform so it tracks drift/zoom with zero slip!).
 */
export const CabinAirLoop: React.FC = () => {
  const frame = useCurrentFrame();
  const dashOffset = -(frame * 9);
  const fade = interpolate(frame, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const pulse = 0.85 + 0.15 * Math.sin(frame * 0.35);

  return (
    <svg
      width="1080"
      height="1920"
      viewBox="0 0 1080 1920"
      style={{ position: "absolute", inset: 0, pointerEvents: "none", opacity: fade }}
    >
      <defs>
        <filter id="cyanGlow" x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="5" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <marker id="cyanArrow" markerWidth="10" markerHeight="10" refX="6" refY="5" orient="auto">
          <path d="M0,1 L9,5 L0,9 Z" fill="#38E8FF" />
        </marker>
        <filter id="redSlashGlow" x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="6" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* Circular cyan airflow loop centered on the X-ray cabin (cx=585, cy=1095) */}
      <g filter="url(#cyanGlow)">
        <ellipse
          cx="585"
          cy="1095"
          rx="225"
          ry="88"
          fill="none"
          stroke="#22D3EE"
          strokeWidth="6.5"
          strokeDasharray="34 22"
          strokeDashoffset={dashOffset}
          strokeLinecap="round"
          opacity="0.92"
        />
        <path
          d="M 455 1024 Q 585 986 712 1024"
          fill="none"
          stroke="#67E8F9"
          strokeWidth="6"
          strokeLinecap="round"
          markerEnd="url(#cyanArrow)"
          opacity={pulse}
        />
        <path
          d="M 718 1164 Q 585 1200 458 1164"
          fill="none"
          stroke="#67E8F9"
          strokeWidth="6"
          strokeLinecap="round"
          markerEnd="url(#cyanArrow)"
          opacity={pulse}
        />
      </g>

      {/* Glowing red barrier slash along closed upper window glass (zero fresh outside air) */}
      <g filter="url(#redSlashGlow)" opacity={0.86 + 0.14 * Math.sin(frame * 0.45)}>
        <line x1="422" y1="964" x2="742" y2="964" stroke="#FF2E3A" strokeWidth="7" strokeLinecap="round" />
        <line x1="564" y1="938" x2="600" y2="990" stroke="#FF5A64" strokeWidth="7" strokeLinecap="round" />
        <line x1="600" y1="938" x2="564" y2="990" stroke="#FF5A64" strokeWidth="7" strokeLinecap="round" />
      </g>
    </svg>
  );
};

/**
 * Scene 05: 3 sleek animated glowing red-amber dotted curved SVG arrows
 * rising from beneath the X-ray car floorboard into the cabin interior.
 */
export const ExhaustSeepArrows: React.FC = () => {
  const frame = useCurrentFrame();
  const dashOffset = -(frame * 6.8);
  const fade = interpolate(frame, [0, 10], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <svg
      width="1080"
      height="1920"
      viewBox="0 0 1080 1920"
      style={{ position: "absolute", inset: 0, pointerEvents: "none", opacity: fade }}
    >
      <defs>
        <filter id="amberDangerGlow" x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="5.5" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <marker id="amberHead" markerWidth="11" markerHeight="11" refX="6" refY="5" orient="auto">
          <path d="M0,1 L10,5 L0,9 Z" fill="#FF7B29" />
        </marker>
        <linearGradient id="seepGrad" x1="0%" y1="100%" x2="0%" y2="0%">
          <stop offset="0%" stopColor="#FF2424" />
          <stop offset="100%" stopColor="#FFC107" />
        </linearGradient>
      </defs>

      <g filter="url(#amberDangerGlow)">
        {/* Rear hatch / exhaust seepage */}
        <path
          d="M 225 1375 Q 195 1215 275 1030"
          fill="none"
          stroke="url(#seepGrad)"
          strokeWidth="8.5"
          strokeDasharray="16 18"
          strokeDashoffset={dashOffset}
          strokeLinecap="round"
          markerEnd="url(#amberHead)"
        />
        {/* Center cabin floorboard seepage */}
        <path
          d="M 435 1395 Q 405 1225 455 1015"
          fill="none"
          stroke="url(#seepGrad)"
          strokeWidth="9.5"
          strokeDasharray="16 18"
          strokeDashoffset={dashOffset - 12}
          strokeLinecap="round"
          markerEnd="url(#amberHead)"
        />
        {/* Front dashboard / firewall seepage */}
        <path
          d="M 650 1375 Q 690 1215 605 1030"
          fill="none"
          stroke="url(#seepGrad)"
          strokeWidth="8.5"
          strokeDasharray="16 18"
          strokeDashoffset={dashOffset - 24}
          strokeLinecap="round"
          markerEnd="url(#amberHead)"
        />
      </g>
    </svg>
  );
};

/**
 * Scene 10: Subtle translucent white fresh-air breeze ribbons gliding gently inward
 * through the cracked open top window gap.
 */
export const FreshBreezeRibbons: React.FC = () => {
  const frame = useCurrentFrame();
  const fade = interpolate(frame, [0, 8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const shift = (frame * 15) % 240;

  return (
    <svg
      width="1080"
      height="1920"
      viewBox="0 0 1080 1920"
      style={{ position: "absolute", inset: 0, pointerEvents: "none", opacity: fade }}
    >
      <defs>
        <filter id="breezeBlur" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="3.5" />
        </filter>
        <linearGradient id="breezeGrad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0" />
          <stop offset="45%" stopColor="#FFFFFF" stopOpacity="0.88" />
          <stop offset="100%" stopColor="#D1FAE5" stopOpacity="0" />
        </linearGradient>
      </defs>

      <g filter="url(#breezeBlur)">
        {[
          { d: "M 95 520 Q 380 460 660 525 T 990 500", off: 0, w: 7.5, op: 0.8 },
          { d: "M 65 605 Q 355 550 650 615 T 1010 580", off: -65, w: 6, op: 0.68 },
          { d: "M 140 685 Q 415 635 710 695 T 995 660", off: -130, w: 4.5, op: 0.56 },
        ].map((line, i) => (
          <path
            key={i}
            d={line.d}
            fill="none"
            stroke="url(#breezeGrad)"
            strokeWidth={line.w}
            strokeLinecap="round"
            strokeDasharray="240 240"
            strokeDashoffset={-(shift + line.off)}
            opacity={line.op}
          />
        ))}
      </g>
    </svg>
  );
};
