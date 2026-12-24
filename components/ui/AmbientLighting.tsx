"use client";

import React, { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";

const RgbAmbientCanvas = dynamic(
  () => import("@/components/3d/RgbAmbientCanvas").then((mod) => mod.RgbAmbientCanvas),
  { ssr: false }
);

export function AmbientLighting() {
  const { scrollY } = useScroll();
  const prefersReducedMotion = useReducedMotion();
  const [mousePos, setMousePos] = useState({ x: 0.5, y: 0.5 });
  const [isDesktop, setIsDesktop] = useState(false);

  useEffect(() => {
    const hoverQuery = window.matchMedia("(hover: hover) and (pointer: fine)");
    const updateDevice = () => {
      setIsDesktop(hoverQuery.matches && window.innerWidth >= 768);
    };

    updateDevice();
    window.addEventListener("resize", updateDevice, { passive: true });

    if (!hoverQuery.matches) {
      return () => window.removeEventListener("resize", updateDevice);
    }

    const handleMouseMove = (event: MouseEvent) => {
      setMousePos({
        x: event.clientX / window.innerWidth,
        y: event.clientY / window.innerHeight,
      });
    };

    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    return () => {
      window.removeEventListener("resize", updateDevice);
      window.removeEventListener("mousemove", handleMouseMove);
    };
  }, []);

  const orb1Y = useTransform(scrollY, [0, 3000], [0, 260]);
  const orb2Y = useTransform(scrollY, [0, 3000], [0, -220]);
  const orb3Y = useTransform(scrollY, [0, 4000], [0, 300]);

  return (
    <div
      className="fixed inset-0 pointer-events-none overflow-hidden z-0 max-w-full"
      aria-hidden="true"
    >
      {/* Theme-aware base surface */}
      <div
        className="absolute inset-0 transition-colors duration-300"
        style={{ backgroundColor: "var(--bg-base)" }}
      />

      {/* Ambient RGB orbs scaled by --orb-opacity for dark/light balance */}
      <div
        className="absolute inset-0 transition-opacity duration-300"
        style={{ opacity: "var(--orb-opacity)" }}
      >
        {/* Dynamic cursor ambient follower (fine-pointer desktop only) */}
        {isDesktop && !prefersReducedMotion && (
          <div
            className="absolute rounded-full blur-[130px]"
            style={{
              width: 520,
              height: 520,
              left: `${mousePos.x * 100}%`,
              top: `${mousePos.y * 100}%`,
              transform: "translate(-50%, -50%)",
              background:
                "radial-gradient(circle, color-mix(in srgb, var(--rgb-cyan) 75%, transparent) 0%, color-mix(in srgb, var(--rgb-violet) 40%, transparent) 48%, transparent 72%)",
              transition:
                "left 0.85s cubic-bezier(0.16, 1, 0.3, 1), top 0.85s cubic-bezier(0.16, 1, 0.3, 1)",
            }}
          />
        )}

        {/* Orb 1: Electric Cyan (Top Left / Hero) */}
        <motion.div
          style={{
            y: prefersReducedMotion ? 0 : orb1Y,
            background:
              "radial-gradient(circle, var(--rgb-cyan) 0%, transparent 68%)",
          }}
          animate={
            prefersReducedMotion
              ? undefined
              : {
                  scale: [1, 1.07, 0.96, 1],
                  x: [0, 28, -14, 0],
                }
          }
          transition={{
            duration: 18,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          className="absolute -top-[90px] sm:-top-[140px] left-[4%] sm:left-[12%] w-[340px] sm:w-[680px] h-[340px] sm:h-[580px] rounded-full blur-[95px] sm:blur-[155px]"
        />

        {/* Orb 2: Laser Blue (Top Right) */}
        <motion.div
          style={{
            y: prefersReducedMotion ? 0 : orb2Y,
            background:
              "radial-gradient(circle, var(--rgb-blue) 0%, transparent 68%)",
          }}
          animate={
            prefersReducedMotion
              ? undefined
              : {
                  scale: [1, 0.94, 1.08, 1],
                  x: [0, -24, 18, 0],
                }
          }
          transition={{
            duration: 21,
            repeat: Infinity,
            ease: "easeInOut",
            delay: 1.5,
          }}
          className="absolute top-[18%] -right-[80px] sm:-right-[120px] w-[360px] sm:w-[700px] h-[360px] sm:h-[600px] rounded-full blur-[100px] sm:blur-[165px]"
        />

        {/* Orb 3: Neon Violet (Mid Left) */}
        <motion.div
          style={{
            y: prefersReducedMotion ? 0 : orb3Y,
            background:
              "radial-gradient(circle, var(--rgb-violet) 0%, transparent 68%)",
          }}
          animate={
            prefersReducedMotion
              ? undefined
              : {
                  scale: [1, 1.05, 0.95, 1],
                  x: [0, 20, -22, 0],
                }
          }
          transition={{
            duration: 24,
            repeat: Infinity,
            ease: "easeInOut",
            delay: 3.5,
          }}
          className="absolute top-[52%] -left-[70px] sm:-left-[130px] w-[340px] sm:w-[680px] h-[340px] sm:h-[580px] rounded-full blur-[100px] sm:blur-[165px]"
        />

        {/* Orb 4: Hot Magenta (Bottom Right) */}
        <motion.div
          style={{
            background:
              "radial-gradient(circle, var(--rgb-magenta) 0%, transparent 68%)",
          }}
          animate={
            prefersReducedMotion
              ? undefined
              : {
                  scale: [1, 1.08, 0.97, 1],
                  x: [0, -18, 16, 0],
                }
          }
          transition={{
            duration: 20,
            repeat: Infinity,
            ease: "easeInOut",
            delay: 5,
          }}
          className="absolute -bottom-[80px] sm:-bottom-[120px] right-[8%] sm:right-[16%] w-[320px] sm:w-[620px] h-[320px] sm:h-[520px] rounded-full blur-[95px] sm:blur-[155px]"
        />
      </div>

      {/* Subtle theme-adaptive radial dot grid */}
      <div
        className="absolute inset-0"
        style={{
          backgroundImage:
            "radial-gradient(var(--grid-dot) 1px, transparent 1px)",
          backgroundSize: "32px 32px",
        }}
      />

      {/* Lazy-mounted Three.js RGB particle atmosphere */}
      <RgbAmbientCanvas />
    </div>
  );
}
