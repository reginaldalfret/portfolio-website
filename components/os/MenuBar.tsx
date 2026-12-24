"use client";

import React, { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Sun, Moon, Github, Linkedin, Menu, X } from "lucide-react";
import { useTheme } from "@/components/os/ThemeProvider";
import { PORTFOLIO_DATA } from "@/lib/portfolioData";
import { cn } from "@/lib/utils";

interface NavItem {
  label: string;
  href: string;
  hash?: string;
}

const NAV_ITEMS: NavItem[] = [
  { label: "Home", href: "/" },
  { label: "About", href: "/about" },
  { label: "Projects", href: "/#projects", hash: "#projects" },
  { label: "Open Source", href: "/#open-source", hash: "#open-source" },
  { label: "Engineering Lab", href: "/lab" },
  { label: "Contact", href: "/#contact", hash: "#contact" },
];

export function MenuBar() {
  const pathname = usePathname();
  const { theme, toggleTheme } = useTheme();

  const [mounted, setMounted] = useState(false);
  const [time, setTime] = useState("");
  const [activeHash, setActiveHash] = useState("");
  const [mobileOpen, setMobileOpen] = useState(false);

  // Format local HH:MM strictly after mount to avoid hydration mismatch
  useEffect(() => {
    setMounted(true);

    const updateClock = () => {
      const now = new Date();
      const hours = String(now.getHours()).padStart(2, "0");
      const minutes = String(now.getMinutes()).padStart(2, "0");
      setTime(`${hours}:${minutes}`);
    };

    updateClock();
    const interval = window.setInterval(updateClock, 15000);
    return () => window.clearInterval(interval);
  }, []);

  // Track URL hash for in-page section active states
  useEffect(() => {
    const syncHash = () => setActiveHash(window.location.hash || "");
    syncHash();
    window.addEventListener("hashchange", syncHash);
    return () => window.removeEventListener("hashchange", syncHash);
  }, [pathname]);

  // Close mobile drawer on route change
  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  // Close mobile drawer on Escape key
  useEffect(() => {
    if (!mobileOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMobileOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [mobileOpen]);

  const isNavItemActive = useCallback(
    (item: NavItem) => {
      if (item.hash) {
        return pathname === "/" && activeHash === item.hash;
      }
      if (item.href === "/") {
        return pathname === "/" && !NAV_ITEMS.some((n) => n.hash && n.hash === activeHash);
      }
      return pathname === item.href || Boolean(pathname?.startsWith(`${item.href}/`));
    },
    [pathname, activeHash]
  );

  const handleNavClick = (item: NavItem) => {
    setActiveHash(item.hash ?? "");
    setMobileOpen(false);
  };

  return (
    <header className="fixed top-0 inset-x-0 z-50 h-12">
      <div
        className={cn(
          "glass-1 h-full w-full border-x-0 border-t-0",
          "flex items-center justify-between px-3 sm:px-5"
        )}
      >
        {/* Left: Original geometric RA brand mark + name + availability dot */}
        <Link
          href="/"
          onClick={() => handleNavClick(NAV_ITEMS[0])}
          aria-label="Reginald Alfret — Home"
          className="focus-rgb flex items-center gap-2.5 rounded-lg px-1.5 py-1 transition-colors hover:bg-[var(--glass-bg-hover)] shrink-0"
        >
          <span
            aria-hidden="true"
            className="relative inline-flex h-6 w-6 items-center justify-center rounded-[7px] p-[1.5px]"
            style={{
              background:
                "linear-gradient(135deg, #00E5FF 0%, #3478FF 35%, #9B5CFF 70%, #FF35C8 100%)",
            }}
          >
            <span className="flex h-full w-full items-center justify-center rounded-[5.5px] bg-[var(--bg-base)] text-[10px] font-bold tracking-tight text-[var(--text-primary)]">
              RA
            </span>
          </span>

          <span className="text-xs font-semibold tracking-[0.12em] text-[var(--text-primary)] whitespace-nowrap">
            REGINALD ALFRET
          </span>

          <span
            title="Available for opportunities"
            aria-label="Available for opportunities"
            className="inline-block h-2 w-2 rounded-full shrink-0"
            style={{
              backgroundColor: "#B8FF5A",
              boxShadow: "0 0 8px rgba(184, 255, 90, 0.7)",
            }}
          />
        </Link>

        {/* Center: Desktop navigation */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-1"
        >
          {NAV_ITEMS.map((item) => {
            const active = isNavItemActive(item);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => handleNavClick(item)}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "focus-rgb relative rounded-lg px-2.5 py-1 text-xs font-medium whitespace-nowrap transition-colors",
                  active
                    ? "bg-[var(--glass-bg-hover)] text-[var(--text-primary)]"
                    : "text-[var(--text-secondary)] hover:bg-[var(--glass-bg)] hover:text-[var(--text-primary)]"
                )}
              >
                {item.label}
                {active && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-2.5 -bottom-[1px] h-[1.5px] rounded-full"
                    style={{
                      background:
                        "linear-gradient(90deg, #00E5FF, #9B5CFF, #FF35C8)",
                    }}
                  />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Right: Controls, social shortcuts, live clock, mobile toggle */}
        <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={
              mounted
                ? theme === "dark"
                  ? "Switch to light mode"
                  : "Switch to dark mode"
                : "Toggle color theme"
            }
            className="focus-rgb inline-flex h-8 w-8 items-center justify-center rounded-lg text-[var(--text-secondary)] transition-colors hover:bg-[var(--glass-bg-hover)] hover:text-[var(--text-primary)]"
          >
            {theme === "light" ? (
              <Moon className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Sun className="h-4 w-4" aria-hidden="true" />
            )}
          </button>

          <a
            href={PORTFOLIO_DATA.personal.github}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="GitHub profile (opens in new tab)"
            className="focus-rgb inline-flex h-8 w-8 items-center justify-center rounded-lg text-[var(--text-secondary)] transition-colors hover:bg-[var(--glass-bg-hover)] hover:text-[var(--text-primary)]"
          >
            <Github className="h-4 w-4" aria-hidden="true" />
          </a>

          <a
            href={PORTFOLIO_DATA.personal.linkedin}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="LinkedIn profile (opens in new tab)"
            className="focus-rgb inline-flex h-8 w-8 items-center justify-center rounded-lg text-[var(--text-secondary)] transition-colors hover:bg-[var(--glass-bg-hover)] hover:text-[var(--text-primary)]"
          >
            <Linkedin className="h-4 w-4" aria-hidden="true" />
          </a>

          {mounted && time && (
            <span
              aria-label={`Local time ${time}`}
              className="hidden lg:inline-flex items-center rounded-md border border-[var(--glass-border)] bg-[var(--glass-bg)] px-2 py-0.5 font-mono text-[11px] font-medium tabular-nums text-[var(--text-primary)]"
            >
              {time}
            </span>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-menubar-nav"
            aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
            className="focus-rgb md:hidden inline-flex h-8 w-8 items-center justify-center rounded-lg text-[var(--text-primary)] transition-colors hover:bg-[var(--glass-bg-hover)]"
          >
            {mobileOpen ? (
              <X className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Menu className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile slide-down glass navigation panel */}
      {mobileOpen && (
        <div
          id="mobile-menubar-nav"
          role="dialog"
          aria-modal="false"
          aria-label="Mobile navigation"
          className="md:hidden px-3 pt-2"
        >
          <nav
            aria-label="Mobile primary navigation"
            className="glass-1 rounded-2xl p-2 shadow-lg flex flex-col gap-1"
          >
            {NAV_ITEMS.map((item) => {
              const active = isNavItemActive(item);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => handleNavClick(item)}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "focus-rgb flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors",
                    active
                      ? "bg-[var(--glass-bg-hover)] text-[var(--text-primary)]"
                      : "text-[var(--text-secondary)] hover:bg-[var(--glass-bg)] hover:text-[var(--text-primary)]"
                  )}
                >
                  <span>{item.label}</span>
                  {active && (
                    <span
                      aria-hidden="true"
                      className="h-1.5 w-1.5 rounded-full"
                      style={{ backgroundColor: "#00E5FF" }}
                    />
                  )}
                </Link>
              );
            })}
          </nav>
        </div>
      )}
    </header>
  );
}

export default MenuBar;
