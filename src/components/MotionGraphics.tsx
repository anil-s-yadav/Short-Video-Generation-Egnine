import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import * as Icons from "lucide-react";
import { CompareConfig, SceneMode, StatConfig, TimelineStep } from "../types";

export interface MotionGraphicsProps {
  mode?: SceneMode;
  iconName?: string;
  title?: string;
  subtitle?: string;
  bullets?: string[];
  primaryColor?: string;
  accentColor?: string;
  stat?: StatConfig;
  compare?: CompareConfig;
  timelineSteps?: TimelineStep[];
  stampText?: string;
}

export const MotionGraphics: React.FC<MotionGraphicsProps> = ({
  mode = "default",
  iconName = "Sparkles",
  title,
  subtitle,
  bullets,
  primaryColor = "#3B82F6",
  accentColor = "#F59E0B",
  stat,
  compare,
  timelineSteps,
  stampText,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Dynamic Lucide icon lookup
  // @ts-expect-error dynamic key lookup
  const IconComponent = Icons[iconName] || Icons.Sparkles;

  // -------------------------------------------------------------
  // MODE 1: STAT COUNTER
  // -------------------------------------------------------------
  if (mode === "statCounter") {
    const statScale = spring({
      frame,
      fps,
      config: { damping: 10, mass: 0.5, stiffness: 120 },
    });

    const statValue = stat?.value ?? "90%";
    const numericPart = parseFloat(String(statValue).replace(/[^0-9.]/g, "")) || 0;
    const isPureNumber = !isNaN(numericPart) && typeof stat?.value === "number";

    const displayNum = isPureNumber
      ? Math.round(interpolate(frame, [0, 20], [0, numericPart], { extrapolateRight: "clamp" }))
      : statValue;

    return (
      <div
        style={{
          width: "100%",
          maxWidth: 820,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          textAlign: "center",
          padding: "0 20px",
          marginTop: -60,
        }}
      >
        <div
          style={{
            transform: `scale(${statScale})`,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
          }}
        >
          {/* Central Glow Orb */}
          <div
            style={{
              position: "relative",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <div
              style={{
                position: "absolute",
                width: 300,
                height: 300,
                borderRadius: "50%",
                background: `radial-gradient(circle, ${accentColor}55 0%, transparent 70%)`,
                filter: "blur(40px)",
              }}
            />
            <span
              style={{
                fontSize: 130,
                fontWeight: 900,
                color: "#FFFFFF",
                letterSpacing: "-0.04em",
                textShadow: `0 0 35px ${accentColor}`,
                lineHeight: 1,
                fontFamily: "Montserrat, sans-serif",
              }}
            >
              {stat?.prefix}
              {displayNum}
              {stat?.suffix}
            </span>
          </div>

          {/* Stat Description Pill */}
          <div
            style={{
              marginTop: 24,
              background: "rgba(15, 23, 42, 0.85)",
              border: `2px solid ${accentColor}`,
              padding: "16px 36px",
              borderRadius: 30,
              boxShadow: "0 10px 30px rgba(0,0,0,0.6)",
            }}
          >
            <span
              style={{
                fontSize: 32,
                fontWeight: 800,
                color: "#FFFFFF",
                textTransform: "uppercase",
                letterSpacing: "0.04em",
              }}
            >
              {stat?.label || title}
            </span>
          </div>
        </div>
      </div>
    );
  }

  // -------------------------------------------------------------
  // MODE 2: SPLIT COMPARE (Contrasting Cards)
  // -------------------------------------------------------------
  if (mode === "splitCompare") {
    const leftSlide = spring({
      frame: frame - 4,
      fps,
      from: -60,
      to: 0,
      config: { damping: 14, mass: 0.6 },
    });
    const leftOpacity = spring({ frame: frame - 4, fps, from: 0, to: 1 });

    const rightSlide = spring({
      frame: frame - 12,
      fps,
      from: 60,
      to: 0,
      config: { damping: 14, mass: 0.6 },
    });
    const rightOpacity = spring({ frame: frame - 12, fps, from: 0, to: 1 });

    const defaultLeft = {
      title: "Consoles",
      subtitle: "Day 1 Launch",
      badge: "READY",
      accent: "#10B981",
    };
    const defaultRight = {
      title: "PC Port",
      subtitle: "18 Months Delay",
      badge: "WAIT",
      accent: "#EF4444",
    };

    const leftData = compare?.left || defaultLeft;
    const rightData = compare?.right || defaultRight;

    return (
      <div
        style={{
          width: "100%",
          maxWidth: 820,
          display: "flex",
          flexDirection: "column",
          gap: 20,
          padding: "0 20px",
          marginTop: -60,
        }}
      >
        {/* Left / Top Option */}
        <div
          style={{
            transform: `translateX(${leftSlide}px)`,
            opacity: leftOpacity,
            background: "rgba(15, 23, 42, 0.88)",
            border: `2px solid ${leftData.accent || "#10B981"}`,
            borderRadius: 24,
            padding: "24px 30px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            boxShadow: `0 10px 30px ${leftData.accent}33`,
          }}
        >
          <div>
            <div style={{ fontSize: 36, fontWeight: 900, color: "#FFFFFF" }}>
              {leftData.title}
            </div>
            {leftData.subtitle && (
              <div style={{ fontSize: 24, color: "rgba(255,255,255,0.7)", marginTop: 4 }}>
                {leftData.subtitle}
              </div>
            )}
          </div>
          <span
            style={{
              background: leftData.accent || "#10B981",
              color: "#000000",
              fontWeight: 900,
              fontSize: 22,
              padding: "8px 20px",
              borderRadius: 14,
            }}
          >
            {leftData.badge || "YES"}
          </span>
        </div>

        {/* VS Indicator */}
        <div
          style={{
            alignSelf: "center",
            background: "#1E293B",
            color: accentColor,
            fontWeight: 900,
            fontSize: 22,
            padding: "6px 18px",
            borderRadius: 20,
            border: "1px solid rgba(255,255,255,0.2)",
          }}
        >
          VS
        </div>

        {/* Right / Bottom Option */}
        <div
          style={{
            transform: `translateX(${rightSlide}px)`,
            opacity: rightOpacity,
            background: "rgba(15, 23, 42, 0.88)",
            border: `2px solid ${rightData.accent || "#EF4444"}`,
            borderRadius: 24,
            padding: "24px 30px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            boxShadow: `0 10px 30px ${rightData.accent}33`,
          }}
        >
          <div>
            <div style={{ fontSize: 36, fontWeight: 900, color: "#FFFFFF" }}>
              {rightData.title}
            </div>
            {rightData.subtitle && (
              <div style={{ fontSize: 24, color: "rgba(255,255,255,0.7)", marginTop: 4 }}>
                {rightData.subtitle}
              </div>
            )}
          </div>
          <span
            style={{
              background: rightData.accent || "#EF4444",
              color: "#FFFFFF",
              fontWeight: 900,
              fontSize: 22,
              padding: "8px 20px",
              borderRadius: 14,
            }}
          >
            {rightData.badge || "WAIT"}
          </span>
        </div>
      </div>
    );
  }

  // -------------------------------------------------------------
  // MODE 3: TIMELINE / MILESTONE PROGRESSION
  // -------------------------------------------------------------
  if (mode === "timeline") {
    const steps = timelineSteps || [
      { label: "Console Launch", done: true },
      { label: "GPU Prices Drop", active: true },
      { label: "PC Release", done: false },
    ];

    const progressHeight = interpolate(
      frame,
      [5, 25],
      [0, (steps.length - 1) * 90],
      { extrapolateRight: "clamp" }
    );

    return (
      <div
        style={{
          width: "100%",
          maxWidth: 780,
          background: "rgba(15, 23, 42, 0.85)",
          backdropFilter: "blur(12px)",
          borderRadius: 28,
          padding: "36px 40px",
          border: "1px solid rgba(255,255,255,0.15)",
          marginTop: -60,
        }}
      >
        <div style={{ fontSize: 32, fontWeight: 900, color: "#FFFFFF", marginBottom: 28, textAlign: "center" }}>
          {title || "ROADMAP TIMELINE"}
        </div>

        <div style={{ position: "relative", display: "flex", flexDirection: "column", gap: 36 }}>
          {/* Animated Connecting Track */}
          <div
            style={{
              position: "absolute",
              top: 24,
              left: 20,
              width: 4,
              height: (steps.length - 1) * 90,
              background: "rgba(255, 255, 255, 0.2)",
            }}
          >
            <div
              style={{
                width: "100%",
                height: `${progressHeight}px`,
                background: `linear-gradient(180deg, #10B981, ${accentColor})`,
                boxShadow: `0 0 10px ${accentColor}`,
              }}
            />
          </div>

          {steps.map((step, idx) => {
            const stepDelay = 6 + idx * 8;
            const stepProgress = spring({ frame: frame - stepDelay, fps, from: 0, to: 1 });

            return (
              <div
                key={idx}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 24,
                  opacity: stepProgress,
                  transform: `translateX(${(1 - stepProgress) * -20}px)`,
                  position: "relative",
                  zIndex: 2,
                }}
              >
                <div
                  style={{
                    width: 44,
                    height: 44,
                    borderRadius: "50%",
                    background: step.done
                      ? "#10B981"
                      : step.active
                      ? accentColor
                      : "rgba(255,255,255,0.2)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    boxShadow: step.active ? `0 0 15px ${accentColor}` : "none",
                  }}
                >
                  {step.done ? (
                    <Icons.Check size={26} color="#000000" strokeWidth={3} />
                  ) : (
                    <span style={{ fontSize: 20, fontWeight: 900, color: "#000000" }}>{idx + 1}</span>
                  )}
                </div>

                <div
                  style={{
                    fontSize: 28,
                    fontWeight: step.active ? 800 : 600,
                    color: step.active ? accentColor : "#FFFFFF",
                  }}
                >
                  {step.label}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // -------------------------------------------------------------
  // MODE 4: STAMP SLAM (Rubber Stamp + 3-Frame Micro-Shake)
  // -------------------------------------------------------------
  if (mode === "stampSlam") {
    const impactFrame = 9;

    // Slam scale: Starts huge (3.2x) and slams down to 1.0x at frame 9
    const slamScale = interpolate(
      frame,
      [0, impactFrame, impactFrame + 3],
      [3.2, 0.95, 1.0],
      { extrapolateRight: "clamp" }
    );

    const slamOpacity = interpolate(frame, [0, 3], [0, 1], { extrapolateRight: "clamp" });

    // Subtle 3-frame camera micro-shake at impact (frames 9, 10, 11)
    let shakeX = 0;
    let shakeY = 0;
    if (frame === impactFrame) {
      shakeX = 10;
      shakeY = -6;
    } else if (frame === impactFrame + 1) {
      shakeX = -8;
      shakeY = 6;
    } else if (frame === impactFrame + 2) {
      shakeX = 4;
      shakeY = -3;
    }

    const stampDisplayText = stampText || title || "DO NOT BUY!";

    return (
      <div
        style={{
          width: "100%",
          maxWidth: 820,
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          padding: "0 20px",
          transform: `translate(${shakeX}px, ${shakeY}px)`,
          marginTop: -60,
        }}
      >
        <div
          style={{
            transform: `scale(${slamScale}) rotate(-11deg)`,
            opacity: slamOpacity,
            border: "8px solid #EF4444",
            padding: "20px 48px",
            borderRadius: 16,
            background: "rgba(239, 68, 68, 0.15)",
            backdropFilter: "blur(6px)",
            boxShadow: "0 0 50px rgba(239, 68, 68, 0.6), inset 0 0 30px rgba(239, 68, 68, 0.4)",
            textAlign: "center",
          }}
        >
          <span
            style={{
              fontSize: 68,
              fontWeight: 900,
              color: "#EF4444",
              letterSpacing: "0.08em",
              textTransform: "uppercase",
              textShadow: "0 0 20px rgba(239, 68, 68, 0.8)",
              display: "block",
              fontFamily: "Montserrat, sans-serif",
            }}
          >
            {stampDisplayText}
          </span>
        </div>
      </div>
    );
  }

  // -------------------------------------------------------------
  // DEFAULT MODE: Animated Icon + Title + Bullets
  // -------------------------------------------------------------
  const iconScale = spring({
    frame,
    fps,
    config: { damping: 12, mass: 0.5, stiffness: 100 },
  });

  const titleOffset = spring({
    frame: frame - 4,
    fps,
    from: 30,
    to: 0,
    config: { damping: 14, mass: 0.6, stiffness: 90 },
  });

  const titleOpacity = spring({
    frame: frame - 4,
    fps,
    from: 0,
    to: 1,
    config: { damping: 14 },
  });

  return (
    <div
      style={{
        position: "relative",
        zIndex: 10,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: "0 30px",
        textAlign: "center",
        maxWidth: 820,
        marginTop: -60,
      }}
    >
      {/* Animated Icon Pill */}
      {iconName && (
        <div
          style={{
            transform: `scale(${iconScale})`,
            marginBottom: 20,
            width: 90,
            height: 90,
            borderRadius: "50%",
            background: `linear-gradient(135deg, ${primaryColor}, ${accentColor})`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            boxShadow: `0 10px 30px ${primaryColor}66`,
          }}
        >
          <IconComponent size={46} color="#FFFFFF" strokeWidth={2.2} />
        </div>
      )}

      {/* Scene Title */}
      {title && (
        <h1
          style={{
            fontSize: 52,
            fontWeight: 900,
            color: "#FFFFFF",
            letterSpacing: "-0.02em",
            margin: 0,
            transform: `translateY(${titleOffset}px)`,
            opacity: titleOpacity,
            textShadow: "0 4px 20px rgba(0,0,0,0.8)",
            lineHeight: 1.15,
          }}
        >
          {title}
        </h1>
      )}

      {/* Subtitle */}
      {subtitle && (
        <p
          style={{
            fontSize: 28,
            fontWeight: 600,
            color: "rgba(255, 255, 255, 0.85)",
            marginTop: 14,
            marginBottom: 0,
            lineHeight: 1.35,
            textShadow: "0 2px 10px rgba(0,0,0,0.7)",
          }}
        >
          {subtitle}
        </p>
      )}

      {/* Bullet points */}
      {bullets && bullets.length > 0 && (
        <div
          style={{
            marginTop: 24,
            display: "flex",
            flexDirection: "column",
            gap: 14,
            alignItems: "flex-start",
            width: "100%",
          }}
        >
          {bullets.map((bullet, idx) => {
            const bulletDelay = 8 + idx * 7;
            const bulletProgress = spring({
              frame: frame - bulletDelay,
              fps,
              from: 0,
              to: 1,
            });

            return (
              <div
                key={idx}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 14,
                  opacity: bulletProgress,
                  transform: `translateX(${(1 - bulletProgress) * -20}px)`,
                  background: "rgba(15, 23, 42, 0.85)",
                  padding: "12px 20px",
                  borderRadius: 14,
                  borderLeft: `4px solid ${accentColor}`,
                  width: "100%",
                }}
              >
                <Icons.CheckCircle2 size={24} color={accentColor} />
                <span
                  style={{
                    fontSize: 24,
                    fontWeight: 700,
                    color: "#FFFFFF",
                  }}
                >
                  {bullet}
                </span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
