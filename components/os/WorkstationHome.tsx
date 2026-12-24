"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  ArrowUpRight,
  Award,
  Briefcase,
  Code2,
  Cpu,
  Download,
  ExternalLink,
  GitPullRequest,
  Github,
  GraduationCap,
  Layers,
  Linkedin,
  Mail,
  MapPin,
  Phone,
  Search,
  Sparkles,
  Terminal,
  User,
} from "lucide-react";
import { GlassWindow, AccentTone } from "@/components/os/GlassWindow";
import { PORTFOLIO_DATA } from "@/lib/portfolioData";
import {
  OPEN_SOURCE_CONTRIBUTIONS,
  OPEN_SOURCE_METRICS,
} from "@/lib/openSourceContributions";
import { OrgLogo } from "@/components/opensource/OrgLogos";
import stackRegistry from "@/data/stack-registry.json";
import {
  trackContactClick,
  trackOpenSourceClick,
  trackProjectOpen,
  trackResumeDownload,
  ProjectIdentifier,
} from "@/lib/analytics";

const PROJECT_ROUTES: Record<string, { href: string; id: ProjectIdentifier; category: string; accent: AccentTone }> = {
  "project-301": {
    href: "/projects/301-super-ai-agents",
    id: "301-super-ai-agents",
    category: "AI Agents",
    accent: "cyan",
  },
  "project-tor": {
    href: "/projects/tor-unveil",
    id: "tor-unveil",
    category: "Cybersecurity AI",
    accent: "red",
  },
  "project-crop": {
    href: "/projects/ai-crop-recommendation",
    id: "ai-crop-recommendation",
    category: "Agri-Tech ML",
    accent: "green",
  },
};

const APP_LAUNCHERS: {
  label: string;
  desc: string;
  href: string;
  accent: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  {
    label: "About.app",
    desc: "Experience & skills",
    href: "/about",
    accent: "#3478FF",
    icon: User,
  },
  {
    label: "Projects.app",
    desc: "Featured builds",
    href: "#projects",
    accent: "#00E5FF",
    icon: Cpu,
  },
  {
    label: "OpenSource.app",
    desc: `${OPEN_SOURCE_METRICS.mergedCount} merged PRs`,
    href: "#open-source",
    accent: "#B8FF5A",
    icon: GitPullRequest,
  },
  {
    label: "EngineeringLab.app",
    desc: "12 framework stacks",
    href: "/lab",
    accent: "#9B5CFF",
    icon: Layers,
  },
  {
    label: "Contact.app",
    desc: "Email & socials",
    href: "#contact",
    accent: "#FF35C8",
    icon: Mail,
  },
];

const PROJECT_CATEGORIES = ["All", "AI Agents", "Cybersecurity AI", "Agri-Tech ML"];

export function WorkstationHome() {
  const [projectCategory, setProjectCategory] = useState("All");
  const [prSearch, setPrSearch] = useState("");
  const [showAllPrs, setShowAllPrs] = useState(false);

  const filteredProjects = useMemo(() => {
    if (projectCategory === "All") return PORTFOLIO_DATA.projects;
    return PORTFOLIO_DATA.projects.filter(
      (p) => PROJECT_ROUTES[p.id]?.category === projectCategory
    );
  }, [projectCategory]);

  const filteredPrs = useMemo(() => {
    const merged = OPEN_SOURCE_CONTRIBUTIONS.filter((c) => c.status === "merged");
    const q = prSearch.trim().toLowerCase();
    if (!q) return merged;
    return merged.filter(
      (c) =>
        c.organization.toLowerCase().includes(q) ||
        c.repository.toLowerCase().includes(q) ||
        c.title.toLowerCase().includes(q) ||
        c.category.toLowerCase().includes(q)
    );
  }, [prSearch]);

  const visiblePrs = showAllPrs ? filteredPrs : filteredPrs.slice(0, 12);

  return (
    <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 pt-20 pb-28 sm:pb-32 space-y-8">
      {/* 1. HERO WORKSTATION IDENTITY WINDOW */}
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
      >
        <GlassWindow
          appName="Workstation.app"
          subtitle="reginaldalfret.tech"
          accent="cyan"
          rgbEdge
          bodyClassName="p-6 sm:p-10 md:p-12"
          rightSlot={
            <span className="inline-flex items-center gap-1.5 text-[10px] sm:text-[11px] font-mono px-2 sm:px-2.5 py-0.5 sm:py-1 rounded-full bg-[#B8FF5A]/10 text-[#B8FF5A] border border-[#B8FF5A]/30 whitespace-nowrap">
              <span className="w-1.5 h-1.5 rounded-full bg-[#B8FF5A] animate-pulse" />
              <span className="hidden sm:inline">Software Developer @ DailyGurus</span>
              <span className="sm:hidden">DailyGurus</span>
            </span>
          }
        >
          <div className="grid lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-8 space-y-5">
              <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-[var(--text-secondary)]">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full glass-2">
                  <MapPin className="w-3.5 h-3.5 text-[#00E5FF]" />
                  {PORTFOLIO_DATA.personal.location}
                </span>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full glass-2">
                  <Terminal className="w-3.5 h-3.5 text-[#9B5CFF]" />
                  AI &amp; DS Engineer · Open Source
                </span>
              </div>

              <div className="space-y-2">
                <p className="text-xs sm:text-sm font-mono uppercase tracking-[0.22em] text-[#00E5FF]">
                  {PORTFOLIO_DATA.personal.name}
                </p>
                <h1 className="hero-headline font-bold tracking-tight text-[var(--text-primary)]">
                  Building things that{" "}
                  <span className="rgb-text">probably shouldn&apos;t exist</span>{" "}
                  yet.
                </h1>
              </div>

              <p className="text-sm sm:text-base md:text-lg text-[var(--text-secondary)] max-w-2xl leading-relaxed">
                AI &amp; Data Science Engineer, open-source contributor, and experimental builder exploring the boundaries of software, intelligent systems, and emerging technology.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <a
                  href="#projects"
                  className="focus-rgb rgb-btn-primary inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm"
                >
                  <span>Explore My Work</span>
                  <ArrowRight className="w-4 h-4" />
                </a>
                <a
                  href={PORTFOLIO_DATA.personal.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => trackContactClick("github")}
                  className="focus-rgb glass-2 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-[var(--text-primary)]"
                >
                  <Github className="w-4 h-4" />
                  <span>View GitHub</span>
                </a>
                <a
                  href={PORTFOLIO_DATA.personal.resumeUrl}
                  download
                  onClick={trackResumeDownload}
                  className="focus-rgb glass-2 inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                >
                  <Download className="w-4 h-4 text-[#00E5FF]" />
                  <span>Resume PDF</span>
                </a>
              </div>
            </div>

            {/* Right identity telemetry panel (real repo data only) */}
            <div className="lg:col-span-4 space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div className="glass-2 rounded-2xl p-4">
                  <div className="text-2xl sm:text-3xl font-bold font-mono text-[var(--text-primary)]">
                    {OPEN_SOURCE_METRICS.mergedCount}
                  </div>
                  <div className="text-[11px] font-mono text-[var(--text-secondary)] mt-1">
                    Merged PRs
                  </div>
                </div>
                <div className="glass-2 rounded-2xl p-4">
                  <div className="text-2xl sm:text-3xl font-bold font-mono text-[var(--text-primary)]">
                    {OPEN_SOURCE_METRICS.totalRepositories}
                  </div>
                  <div className="text-[11px] font-mono text-[var(--text-secondary)] mt-1">
                    Upstream Repos
                  </div>
                </div>
                <div className="glass-2 rounded-2xl p-4">
                  <div className="text-2xl sm:text-3xl font-bold font-mono text-[var(--text-primary)]">
                    {stackRegistry.length}
                  </div>
                  <div className="text-[11px] font-mono text-[var(--text-secondary)] mt-1">
                    Lab Stacks
                  </div>
                </div>
                <div className="glass-2 rounded-2xl p-4">
                  <div className="text-2xl sm:text-3xl font-bold font-mono text-[var(--text-primary)]">
                    3×
                  </div>
                  <div className="text-[11px] font-mono text-[var(--text-secondary)] mt-1">
                    1st Place Wins
                  </div>
                </div>
              </div>
              <div className="glass-2 rounded-2xl p-3.5 flex items-center justify-between gap-2 text-xs font-mono text-[var(--text-secondary)]">
                <span>B.Tech AI &amp; DS · Final Year</span>
                <span className="text-[#00E5FF]">CGPA 8.2</span>
              </div>
            </div>
          </div>

          {/* App Launcher Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5 mt-8 pt-6 border-t border-[var(--glass-border)]">
            {APP_LAUNCHERS.map((app) => {
              const Icon = app.icon;
              const content = (
                <div className="group glass-2 rounded-xl p-3 flex items-center gap-3 h-full">
                  <div
                    className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0 border border-white/10 transition-transform duration-200 group-hover:scale-110"
                    style={{
                      backgroundColor: `${app.accent}1A`,
                      color: app.accent,
                    }}
                  >
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-mono font-semibold text-[var(--text-primary)] truncate">
                      {app.label}
                    </div>
                    <div className="text-[11px] text-[var(--text-secondary)] truncate">
                      {app.desc}
                    </div>
                  </div>
                </div>
              );
              return app.href.startsWith("#") ? (
                <a key={app.label} href={app.href} className="focus-rgb rounded-xl">
                  {content}
                </a>
              ) : (
                <Link key={app.label} href={app.href} className="focus-rgb rounded-xl">
                  {content}
                </Link>
              );
            })}
          </div>
        </GlassWindow>
      </motion.div>

      {/* 2. FEATURED PROJECTS — Projects.app */}
      <GlassWindow
        id="projects"
        appName="Projects.app"
        subtitle="Award-winning systems & AI builds"
        accent="blue"
        rightSlot={
          <div className="hidden sm:flex items-center gap-1.5">
            {PROJECT_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setProjectCategory(cat)}
                className={`focus-rgb px-2.5 py-1 rounded-lg text-[11px] font-mono transition-colors ${
                  projectCategory === cat
                    ? "bg-[#00E5FF]/20 text-[#00E5FF] border border-[#00E5FF]/40"
                    : "text-[var(--text-secondary)] hover:text-[var(--text-primary)] border border-transparent hover:border-[var(--glass-border)]"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        }
      >
        <div className="flex sm:hidden flex-wrap gap-1.5 mb-4">
          {PROJECT_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setProjectCategory(cat)}
              className={`focus-rgb px-3 py-1.5 rounded-lg text-[11px] font-mono ${
                projectCategory === cat
                  ? "bg-[#00E5FF]/20 text-[#00E5FF] border border-[#00E5FF]/40"
                  : "glass-2 text-[var(--text-secondary)]"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="grid md:grid-cols-3 gap-4">
          {filteredProjects.map((project) => {
            const meta = PROJECT_ROUTES[project.id];
            return (
              <article
                key={project.id}
                className="group glass-3 rounded-2xl p-5 flex flex-col justify-between gap-4 hover:-translate-y-0.5"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-mono text-[var(--text-secondary)]">
                      #{project.number} · {meta?.category}
                    </span>
                    <span
                      className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded-full border"
                      style={{
                        color: project.theme.accent,
                        borderColor: `${project.theme.accent}45`,
                        backgroundColor: `${project.theme.accent}14`,
                      }}
                    >
                      <Award className="w-3 h-3 inline mr-1 -mt-0.5" />
                      1st Place
                    </span>
                  </div>

                  <div>
                    <h2 className="text-lg font-bold text-[var(--text-primary)] tracking-tight">
                      {project.title}
                    </h2>
                    <p className="text-xs font-mono text-[var(--text-secondary)] mt-0.5">
                      {project.tagline}
                    </p>
                  </div>

                  <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                    {project.description}
                  </p>

                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {project.technologies.slice(0, 5).map((tech) => (
                      <span
                        key={tech}
                        className="text-[10px] font-mono px-2 py-0.5 rounded-md border border-[var(--glass-border)] bg-[var(--glass-bg)] text-[var(--text-secondary)]"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 pt-3 border-t border-[var(--glass-border)]">
                  <Link
                    href={meta?.href ?? "/#projects"}
                    onClick={() => meta && trackProjectOpen(meta.id)}
                    className="focus-rgb inline-flex items-center gap-1.5 text-xs font-semibold text-[#00E5FF] hover:underline"
                  >
                    <span>Deep Dive</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                  {project.github && (
                    <a
                      href={project.github}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="focus-rgb inline-flex items-center gap-1 text-xs font-mono text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                    >
                      <Github className="w-3.5 h-3.5" />
                      <span>Repo</span>
                    </a>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </GlassWindow>

      {/* 3. OPEN SOURCE DASHBOARD — OpenSource.app */}
      <GlassWindow
        id="open-source"
        appName="OpenSource.app"
        subtitle={OPEN_SOURCE_METRICS.summaryStatement}
        accent="green"
        rightSlot={
          <div className="relative hidden sm:block">
            <Search className="w-3.5 h-3.5 text-[var(--text-secondary)] absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={prSearch}
              onChange={(e) => setPrSearch(e.target.value)}
              placeholder="Filter org or repo..."
              aria-label="Filter open source pull requests"
              className="focus-rgb pl-8 pr-3 py-1 rounded-lg text-xs font-mono bg-[var(--glass-bg)] border border-[var(--glass-border)] text-[var(--text-primary)] placeholder:text-[var(--text-subtle)] w-48"
            />
          </div>
        }
      >
        <div className="sm:hidden relative mb-4">
          <Search className="w-3.5 h-3.5 text-[var(--text-secondary)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={prSearch}
            onChange={(e) => setPrSearch(e.target.value)}
            placeholder="Filter org or repo..."
            aria-label="Filter open source pull requests"
            className="focus-rgb w-full pl-9 pr-3 py-2 rounded-xl text-xs font-mono bg-[var(--glass-bg)] border border-[var(--glass-border)] text-[var(--text-primary)] placeholder:text-[var(--text-subtle)]"
          />
        </div>

        {visiblePrs.length === 0 ? (
          <div className="text-center py-10 text-sm text-[var(--text-secondary)] font-mono">
            No matching merged pull requests for &ldquo;{prSearch}&rdquo;.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {visiblePrs.map((pr) => (
              <a
                key={pr.id}
                href={pr.url}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackOpenSourceClick(pr.repository, pr.prNumber)}
                className="focus-rgb group glass-2 rounded-xl p-3.5 flex flex-col justify-between gap-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-7 h-7 rounded-lg bg-white/[0.06] border border-[var(--glass-border)] p-1 flex items-center justify-center shrink-0">
                      <OrgLogo orgKey={pr.orgKey} className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-[var(--text-primary)] truncate">
                        {pr.organization}
                      </div>
                      <div className="text-[11px] font-mono text-[var(--text-secondary)] truncate">
                        {pr.repository}
                      </div>
                    </div>
                  </div>
                  <span className="text-[10px] font-mono font-semibold px-1.5 py-0.5 rounded bg-[#B8FF5A]/10 text-[#B8FF5A] border border-[#B8FF5A]/25 shrink-0">
                    #{pr.prNumber}
                  </span>
                </div>
                <p className="text-xs text-[var(--text-secondary)] line-clamp-1">
                  {pr.title}
                </p>
              </a>
            ))}
          </div>
        )}

        {filteredPrs.length > 12 && (
          <div className="mt-5 flex justify-center">
            <button
              type="button"
              onClick={() => setShowAllPrs((v) => !v)}
              className="focus-rgb glass-2 px-5 py-2 rounded-xl text-xs font-mono font-semibold text-[var(--text-primary)]"
            >
              {showAllPrs
                ? "Show Top 12"
                : `Show All ${filteredPrs.length} Merged PRs`}
            </button>
          </div>
        )}
      </GlassWindow>

      {/* 4. 12-STACK ENGINEERING LAB — EngineeringLab.app */}
      <GlassWindow
        id="lab"
        appName="EngineeringLab.app"
        subtitle="12 real framework implementations · 1 product"
        accent="violet"
        rightSlot={
          <Link
            href="/lab"
            className="focus-rgb inline-flex items-center gap-1.5 text-xs font-mono font-semibold text-[#C084FC] hover:underline"
          >
            <span>Launch Full Lab</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        }
      >
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2.5">
          {stackRegistry.map((stack) => (
            <Link
              key={stack.id}
              href={stack.previewRoute}
              className="focus-rgb group glass-2 rounded-xl p-3.5 flex flex-col justify-between gap-2"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-semibold text-[var(--text-primary)] truncate">
                  {stack.name}
                </span>
                <ExternalLink className="w-3.5 h-3.5 text-[var(--text-subtle)] group-hover:text-[#00E5FF] transition-colors shrink-0" />
              </div>
              <div className="text-[11px] font-mono text-[var(--text-secondary)] truncate">
                {stack.language}
              </div>
              <div className="text-[10px] font-mono text-[#9B5CFF] uppercase tracking-wider">
                {stack.category}
              </div>
            </Link>
          ))}
        </div>
      </GlassWindow>

      {/* 5. EXPERIENCE & ABOUT — About.app */}
      <GlassWindow
        id="about"
        appName="About.app"
        subtitle="Experience, education & core stack"
        accent="blue"
        rightSlot={
          <Link
            href="/about"
            className="focus-rgb inline-flex items-center gap-1.5 text-xs font-mono font-semibold text-[#60A5FA] hover:underline"
          >
            <span>Full Profile</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        }
      >
        <div className="grid lg:grid-cols-2 gap-6">
          <div className="space-y-4">
            <h2 className="text-sm font-mono uppercase tracking-wider text-[var(--text-secondary)] flex items-center gap-2">
              <Briefcase className="w-4 h-4 text-[#3478FF]" />
              Experience
            </h2>
            {PORTFOLIO_DATA.experience.map((exp) => (
              <div key={exp.company} className="glass-2 rounded-2xl p-4 space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="text-sm font-bold text-[var(--text-primary)]">
                      {exp.company}
                    </div>
                    <div className="text-xs text-[#00E5FF] font-mono">
                      {exp.role}
                    </div>
                  </div>
                  <span className="text-[11px] font-mono text-[var(--text-secondary)] shrink-0">
                    {exp.period}
                  </span>
                </div>
                <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                  {exp.points[0]}
                </p>
              </div>
            ))}
          </div>

          <div className="space-y-4">
            <h2 className="text-sm font-mono uppercase tracking-wider text-[var(--text-secondary)] flex items-center gap-2">
              <GraduationCap className="w-4 h-4 text-[#9B5CFF]" />
              Education &amp; Capabilities
            </h2>
            <div className="glass-2 rounded-2xl p-4 space-y-1.5">
              <div className="text-sm font-bold text-[var(--text-primary)]">
                B.Tech — Artificial Intelligence &amp; Data Science
              </div>
              <div className="text-xs text-[var(--text-secondary)]">
                St. Joseph&apos;s Institute of Technology · Chennai, India
              </div>
              <div className="text-xs font-mono text-[#B8FF5A]">
                CGPA: 8.2 / 10
              </div>
            </div>
            <div className="glass-2 rounded-2xl p-4 space-y-2.5">
              <div className="flex items-center gap-2 text-xs font-mono text-[var(--text-secondary)]">
                <Code2 className="w-3.5 h-3.5 text-[#00E5FF]" />
                Core Technologies
              </div>
              <div className="flex flex-wrap gap-1.5">
                {[
                  "Python",
                  "TypeScript",
                  "Go",
                  "React.js",
                  "Next.js",
                  "FastAPI",
                  "Node.js",
                  "PostgreSQL",
                  "MongoDB",
                  "Docker",
                  "LLMs / LoRA",
                  "Cloudflare Workers",
                ].map((skill) => (
                  <span
                    key={skill}
                    className="text-[11px] font-mono px-2.5 py-1 rounded-lg border border-[var(--glass-border)] bg-[var(--glass-bg)] text-[var(--text-primary)]"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </GlassWindow>

      {/* 6. CONTACT — Contact.app */}
      <GlassWindow
        id="contact"
        appName="Contact.app"
        subtitle="Direct channels & profiles"
        accent="magenta"
      >
        <div className="grid md:grid-cols-12 gap-6 items-center">
          <div className="md:col-span-7 space-y-3">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--text-primary)]">
              Let&apos;s build something{" "}
              <span className="rgb-text">extraordinary</span>.
            </h2>
            <p className="text-sm text-[var(--text-secondary)] max-w-xl leading-relaxed">
              Open to software engineering roles, AI systems research, open-source collaboration, and ambitious product builds.
            </p>
          </div>
          <div className="md:col-span-5 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <a
              href={`mailto:${PORTFOLIO_DATA.personal.email}`}
              onClick={() => trackContactClick("email")}
              className="focus-rgb glass-2 rounded-xl p-3.5 flex items-center gap-2.5 text-xs font-mono text-[var(--text-primary)]"
            >
              <Mail className="w-4 h-4 text-[#FF35C8] shrink-0" />
              <span className="truncate">Email</span>
            </a>
            <a
              href={PORTFOLIO_DATA.personal.github}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackContactClick("github")}
              className="focus-rgb glass-2 rounded-xl p-3.5 flex items-center gap-2.5 text-xs font-mono text-[var(--text-primary)]"
            >
              <Github className="w-4 h-4 text-[#00E5FF] shrink-0" />
              <span>GitHub</span>
            </a>
            <a
              href={PORTFOLIO_DATA.personal.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackContactClick("linkedin")}
              className="focus-rgb glass-2 rounded-xl p-3.5 flex items-center gap-2.5 text-xs font-mono text-[var(--text-primary)]"
            >
              <Linkedin className="w-4 h-4 text-[#3478FF] shrink-0" />
              <span>LinkedIn</span>
            </a>
            <a
              href={`tel:${PORTFOLIO_DATA.personal.phone.replace(/\s+/g, "")}`}
              className="focus-rgb glass-2 rounded-xl p-3.5 flex items-center gap-2.5 text-xs font-mono text-[var(--text-primary)]"
            >
              <Phone className="w-4 h-4 text-[#B8FF5A] shrink-0" />
              <span className="truncate">{PORTFOLIO_DATA.personal.phone}</span>
            </a>
          </div>
        </div>
      </GlassWindow>

      <footer className="text-center text-xs font-mono text-[var(--text-subtle)] pt-4 space-y-1">
        <div>
          <Sparkles className="w-3 h-3 inline mr-1.5 text-[#00E5FF]" />
          BETTER TECHNOLOGY · HAPPIER PEOPLE
        </div>
        <div>
          © {new Date().getFullYear()} Reginald Alfret V · Built with Next.js &amp; Cloudflare Workers
        </div>
      </footer>
    </div>
  );
}
