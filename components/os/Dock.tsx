"use client";

import React, { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Home,
  User,
  FolderGit2,
  GitPullRequest,
  FlaskConical,
  Mail,
  Github,
  Linkedin,
  type LucideIcon,
} from "lucide-react";
import { PORTFOLIO_DATA } from "@/lib/portfolioData";
import { cn } from "@/lib/utils";

interface DockItem {
  id: string;
  label: string;
  href: string;
  icon: LucideIcon;
  accent: string;
  hash?: string;
  external?: boolean;
  showOnMobile?: boolean;
}

const APP_ITEMS: DockItem[] = [
  {
    id: "home",
    label: "Home",
    href: "/",
    icon: Home,
    accent: "#00E5FF",
    showOnMobile: true,
  },
  {
    id: "about",
    label: "About",
    href: "/about",
    icon: User,
    accent: "#3478FF",
    showOnMobile: true,
  },
  {
    id: "projects",
    label: "Projects",
    href: "/#projects",
    hash: "#projects",
    icon: FolderGit2,
    accent: "#9B5CFF",
    showOnMobile: true,
  },
  {
    id: "open-source",
    label: "Open Source",
    href: "/#open-source",
    hash: "#open-source",
    icon: GitPullRequest,
    accent: "#FF35C8",
    showOnMobile: false,
  },
  {
    id: "lab",
    label: "Engineering Lab",
    href: "/lab",
    icon: FlaskConical,
    accent: "#B8FF5A",
    showOnMobile: true,
  },
  {
    id: "contact",
    label: "Contact",
    href: "/#contact",
    hash: "#contact",
    icon: Mail,
    accent: "#FF3B55",
    showOnMobile: true,
  },
];

const SOCIAL_ITEMS: DockItem[] = [
  {
    id: "github",
    label: "GitHub",
    href: PORTFOLIO_DATA.personal.github,
    icon: Github,
    accent: "#00E5FF",
    external: true,
  },
  {
    id: "linkedin",
    label: "LinkedIn",
    href: PORTFOLIO_DATA.personal.linkedin,
    icon: Linkedin,
    accent: "#3478FF",
    external: true,
  },
];

const MOBILE_ITEMS = APP_ITEMS.filter((item) => item.showOnMobile);

function hexToRgba(hex: string, alpha: number): string {
  const clean = hex.replace("#", "");
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

export function Dock() {
  const pathname = usePathname();
  const [activeHash, setActiveHash] = useState("");
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  useEffect(() => {
    const syncHash = () => setActiveHash(window.location.hash || "");
    syncHash();
    window.addEventListener("hashchange", syncHash);
    return () => window.removeEventListener("hashchange", syncHash);
  }, [pathname]);

  const isItemActive = useCallback(
    (item: DockItem) => {
      if (item.external) return false;
      if (item.hash) {
        return pathname === "/" && activeHash === item.hash;
      }
      if (item.href === "/") {
        return pathname === "/" && !APP_ITEMS.some((n) => n.hash && n.hash === activeHash);
      }
      return pathname === item.href || Boolean(pathname?.startsWith(`${item.href}/`));
    },
    [pathname, activeHash]
  );

  // Hide dock cleanly on /stacks/* routes
  if (pathname?.startsWith("/stacks")) {
    return null;
  }

  const renderDesktopItem = (item: DockItem) => {
    const Icon = item.icon;
    const active = isItemActive(item);
    const hovered = hoveredId === item.id;

    const iconStyle: React.CSSProperties = {
      borderColor: hovered || active ? hexToRgba(item.accent, hovered ? 0.8 : 0.45) : undefined,
      boxShadow: hovered
        ? `0 10px 24px -6px ${hexToRgba(item.accent, 0.48)}, 0 0 0 1px ${hexToRgba(item.accent, 0.3)}`
        : active
        ? `0 4px 14px -4px ${hexToRgba(item.accent, 0.32)}`
        : undefined,
      color: hovered || active ? item.accent : undefined,
    };

    const inner = (
      <>
        {/* Floating tooltip label */}
        <span
          role="tooltip"
          className={cn(
            "pointer-events-none absolute -top-10 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-lg px-2.5 py-1 text-[11px] font-medium",
            "glass-1 text-[var(--text-primary)] shadow-md",
            "transition-all duration-150 motion-reduce:transition-none",
            hovered
              ? "opacity-100 translate-y-0"
              : "opacity-0 translate-y-1 group-focus-visible:opacity-100 group-focus-visible:translate-y-0"
          )}
        >
          {item.label}
        </span>

        {/* App Icon Tile */}
        <span
          style={iconStyle}
          className={cn(
            "glass-2 flex h-11 w-11 items-center justify-center rounded-xl text-[var(--text-secondary)]",
            "origin-bottom transition-all duration-200 ease-[cubic-bezier(0.16,1,0.3,1)]",
            "motion-reduce:transition-none motion-reduce:transform-none",
            "hover:scale-125 hover:-translate-y-2 group-focus-visible:scale-110 group-focus-visible:-translate-y-1"
          )}
        >
          <Icon className="h-5 w-5" aria-hidden="true" />
        </span>

        {/* Active indicator dot */}
        <span
          aria-hidden="true"
          className={cn(
            "mt-1 h-1 w-1 rounded-full transition-opacity duration-200",
            active ? "opacity-100" : "opacity-0"
          )}
          style={
            active
              ? {
                  backgroundColor: item.accent,
                  boxShadow: `0 0 6px ${hexToRgba(item.accent, 0.85)}`,
                }
              : undefined
          }
        />
      </>
    );

    const commonProps = {
      "aria-label": item.external ? `${item.label} (opens in new tab)` : item.label,
      onMouseEnter: () => setHoveredId(item.id),
      onMouseLeave: () => setHoveredId((prev) => (prev === item.id ? null : prev)),
      onFocus: () => setHoveredId(item.id),
      onBlur: () => setHoveredId((prev) => (prev === item.id ? null : prev)),
      className:
        "group focus-rgb relative flex flex-col items-center justify-end rounded-xl pt-1 focus-visible:outline-offset-4",
    };

    if (item.external) {
      return (
        <a
          key={item.id}
          href={item.href}
          target="_blank"
          rel="noopener noreferrer"
          {...commonProps}
        >
          {inner}
        </a>
      );
    }

    return (
      <Link
        key={item.id}
        href={item.href}
        aria-current={active ? "page" : undefined}
        onClick={() => setActiveHash(item.hash ?? "")}
        {...commonProps}
      >
        {inner}
      </Link>
    );
  };

  return (
    <div className="fixed bottom-0 sm:bottom-3 left-1/2 -translate-x-1/2 z-40 pb-safe sm:pb-0 pointer-events-none">
      {/* Desktop floating Dock */}
      <nav
        aria-label="Application dock"
        className="hidden sm:flex pointer-events-auto glass-1 items-end gap-2 rounded-2xl px-3 pt-2 pb-1.5 shadow-lg"
      >
        {APP_ITEMS.map(renderDesktopItem)}

        <div
          aria-hidden="true"
          className="mx-1 mb-2 h-8 w-px bg-[var(--glass-border)] self-center"
        />

        {SOCIAL_ITEMS.map(renderDesktopItem)}
      </nav>

      {/* Mobile compact bottom pill */}
      <nav
        aria-label="Mobile application dock"
        className="flex sm:hidden pointer-events-auto glass-1 items-center gap-1 rounded-full px-2 py-1 shadow-lg"
      >
        {MOBILE_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = isItemActive(item);
          return (
            <Link
              key={item.id}
              href={item.href}
              aria-label={item.label}
              aria-current={active ? "page" : undefined}
              onClick={() => setActiveHash(item.hash ?? "")}
              className={cn(
                "focus-rgb relative flex flex-col items-center justify-center rounded-full min-w-[44px] min-h-[44px] transition-colors",
                active
                  ? "bg-[var(--glass-bg-hover)]"
                  : "text-[var(--text-secondary)] hover:bg-[var(--glass-bg)]"
              )}
              style={active ? { color: item.accent } : undefined}
            >
              <Icon className="h-5 w-5" aria-hidden="true" />
              {active && (
                <span
                  aria-hidden="true"
                  className="absolute bottom-1 h-1 w-1 rounded-full"
                  style={{
                    backgroundColor: item.accent,
                    boxShadow: `0 0 6px ${hexToRgba(item.accent, 0.85)}`,
                  }}
                />
              )}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}

export default Dock;
