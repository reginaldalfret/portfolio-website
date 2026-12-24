"use client";

import React, { useRef, useState } from "react";
import { cn } from "@/lib/utils";

export type AccentTone = "cyan" | "blue" | "violet" | "magenta" | "red" | "green";

const ACCENT_MAP: Record<AccentTone, { dot: string; glow: string; badge: string }> = {
  cyan: {
    dot: "bg-[#00E5FF]",
    glow: "rgba(0, 229, 255, 0.16)",
    badge: "text-[#00E5FF] border-[#00E5FF]/30 bg-[#00E5FF]/10",
  },
  blue: {
    dot: "bg-[#3478FF]",
    glow: "rgba(52, 120, 255, 0.16)",
    badge: "text-[#60A5FA] border-[#3478FF]/30 bg-[#3478FF]/10",
  },
  violet: {
    dot: "bg-[#9B5CFF]",
    glow: "rgba(155, 92, 255, 0.18)",
    badge: "text-[#C084FC] border-[#9B5CFF]/30 bg-[#9B5CFF]/10",
  },
  magenta: {
    dot: "bg-[#FF35C8]",
    glow: "rgba(255, 53, 200, 0.15)",
    badge: "text-[#F472B6] border-[#FF35C8]/30 bg-[#FF35C8]/10",
  },
  red: {
    dot: "bg-[#FF3B55]",
    glow: "rgba(255, 59, 85, 0.15)",
    badge: "text-[#FB7185] border-[#FF3B55]/30 bg-[#FF3B55]/10",
  },
  green: {
    dot: "bg-[#B8FF5A]",
    glow: "rgba(184, 255, 90, 0.14)",
    badge: "text-[#B8FF5A] border-[#B8FF5A]/30 bg-[#B8FF5A]/10",
  },
};

interface GlassWindowProps {
  id?: string;
  appName?: string;
  subtitle?: string;
  accent?: AccentTone;
  rgbEdge?: boolean;
  interactiveGlow?: boolean;
  rightSlot?: React.ReactNode;
  className?: string;
  bodyClassName?: string;
  children: React.ReactNode;
}

export function GlassWindow({
  id,
  appName,
  subtitle,
  accent = "cyan",
  rgbEdge = false,
  interactiveGlow = true,
  rightSlot,
  className,
  bodyClassName,
  children,
}: GlassWindowProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [cursor, setCursor] = useState<{ x: number; y: number } | null>(null);
  const tone = ACCENT_MAP[accent];

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!interactiveGlow || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    setCursor({ x: e.clientX - rect.left, y: e.clientY - rect.top });
  };

  return (
    <section
      id={id}
      ref={ref}
      onMouseMove={handleMouseMove}
      onMouseLeave={() => setCursor(null)}
      className={cn(
        "relative rounded-[1.25rem] glass-4 overflow-hidden scroll-mt-24",
        rgbEdge && "rgb-edge",
        className
      )}
    >
      {interactiveGlow && cursor && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -inset-px opacity-70 transition-opacity duration-300 hidden md:block"
          style={{
            background: `radial-gradient(420px circle at ${cursor.x}px ${cursor.y}px, ${tone.glow}, transparent 65%)`,
          }}
        />
      )}

      {appName && (
        <div className="relative z-10 flex items-center justify-between gap-3 px-4 sm:px-5 py-3 border-b border-[var(--glass-border)] bg-[var(--glass-bg)]">
          <div className="flex items-center gap-3 min-w-0">
            {/* Original geometric workstation status indicators (not copied Apple traffic lights) */}
            <div className="flex items-center gap-1.5 shrink-0" aria-hidden="true">
              <span className={cn("w-2 h-2 rounded-full", tone.dot)} />
              <span className="w-2 h-2 rounded-full bg-current opacity-20" />
              <span className="w-2 h-2 rounded-full bg-current opacity-10" />
            </div>
            <div className="flex items-center gap-2 min-w-0">
              <span className="text-xs font-mono font-semibold tracking-wide text-[var(--text-primary)] truncate">
                {appName}
              </span>
              {subtitle && (
                <span className="hidden sm:inline text-[11px] font-mono text-[var(--text-secondary)] truncate">
                  — {subtitle}
                </span>
              )}
            </div>
          </div>
          {rightSlot && <div className="shrink-0">{rightSlot}</div>}
        </div>
      )}

      <div className={cn("relative z-10 p-5 sm:p-7", bodyClassName)}>
        {children}
      </div>
    </section>
  );
}
