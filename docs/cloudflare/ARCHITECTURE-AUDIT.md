# Repository & Architecture Audit — Vercel → Cloudflare Workers (`vinext`)

**Repository:** `E:\Portfolio` (`reginaldalfret/portfolio-website`)  
**Migration Target:** Cloudflare Workers via `vinext`  
**Audit Scope:** Read-only architecture audit covering App Router routes, components, libraries, configuration, Node.js global usage (`__dirname` / `__filename`), environment variables, open-source contribution sync system, and external integrations.

---

## Executive Summary

The Next.js 14 App Router application in `E:\Portfolio` is **highly compatible** with Cloudflare Workers via `vinext`:

- **Zero API routes, Server Actions, middleware, dynamic route segments, or Node.js runtime dependencies** exist in `app/`, `components/`, or `lib/`.
- **Zero `fs`, `path`, `os`, `crypto`, `child_process`, `Buffer`, or `process.cwd()` usage** exists in application runtime code.
- **All 25 components in `components/` are Client Components (`"use client"`)**; server rendering is lightweight and purely declarative across 6 routes.
- **No `next/image`, `next/font`, `next/headers`, `next/server`, `next/cache`, `next/script`, or `next/dynamic` usage.** Only `next/link`, `next/navigation` (`usePathname`), and `@next/third-parties/google` are imported.
- **All `__dirname` / `__filename` occurrences flagged by `vinext check` are non-blocking** — they reside solely in offline tooling scripts (`benchmark/scripts/*.js`, `scripts/*.js`) and a vendored Blazor WASM asset (`public/stacks/blazor/_framework/dotnet.native.8.0.33.9qb2tnteic.js`).
- **One critical asset/routing area to verify during migration:** `next.config.mjs` defines redirects, rewrites (for `/stacks/:stack`, `/portfolio-leptos-:file*`, `/static/portfolio/:file*`), and custom WebAssembly `Content-Type` / `Cache-Control` headers previously duplicated in `vercel.json`. These must be preserved under `vinext` / Cloudflare Workers static asset handling.

---

## 1. Next.js App Router Routes & Special Files (`app/`)

Total files in `app/`: **10** (6 pages, 2 layouts, 2 metadata route handlers).  
Missing special files: No `error.tsx`, `global-error.tsx`, `not-found.tsx`, `loading.tsx`, `middleware.ts`, or `api/**/route.ts`.

| Route | File | Type | Metadata / SEO | Notes |
| --- | --- | --- | --- | --- |
| Root Layout | [app/layout.tsx](file:///E:/Portfolio/app/layout.tsx#L1-L256) | Server Component | `metadataBase: https://reginaldalfret.tech`, title, description, canonical, keywords, icons, OpenGraph, Twitter, robots, JSON-LD `@graph` (`WebSite`, `Person`, 3× `SoftwareApplication`) | Imports `@/styles/globals.css`, `SmoothScroll`, `AmbientLighting`, `NoiseOverlay`, and `GoogleAnalytics` (conditional on `process.env.NEXT_PUBLIC_GA_ID`, lines 250–252). |
| `/` | [app/page.tsx](file:///E:/Portfolio/app/page.tsx#L1-L10) | Server Component | Inherits from root layout | Renders `<ResumePortfolio />`. |
| `/about` | [app/about/page.tsx](file:///E:/Portfolio/app/about/page.tsx#L1-L388) | Server Component | Dedicated `metadata` + JSON-LD (`BreadcrumbList`, `ProfilePage`, `Person`) | Uses `PORTFOLIO_DATA` from `@/lib/portfolioData`, `Footer`, `next/link`, `lucide-react`. |
| `/lab` Layout | [app/lab/layout.tsx](file:///E:/Portfolio/app/lab/layout.tsx#L1-L58) | Server Component | Dedicated `metadata` (canonical `/lab`, OG, Twitter, keywords) | Pass-through wrapper for `/lab`. |
| `/lab` | [app/lab/page.tsx](file:///E:/Portfolio/app/lab/page.tsx#L1-L295) | Client Component (`"use client"`) | Via `app/lab/layout.tsx` | Interactive iframe previewer for 12 stacks using `@/data/stack-registry.json` and `<EngineeringLab />`. |
| `/projects/301-super-ai-agents` | [app/projects/301-super-ai-agents/page.tsx](file:///E:/Portfolio/app/projects/301-super-ai-agents/page.tsx#L1-L309) | Server Component | Dedicated `metadata` + JSON-LD (`BreadcrumbList`, `SoftwareApplication`) | Static case study page. |
| `/projects/tor-unveil` | [app/projects/tor-unveil/page.tsx](file:///E:/Portfolio/app/projects/tor-unveil/page.tsx#L1-L308) | Server Component | Dedicated `metadata` + JSON-LD (`BreadcrumbList`, `SoftwareApplication`) | Static case study page. |
| `/projects/ai-crop-recommendation` | [app/projects/ai-crop-recommendation/page.tsx](file:///E:/Portfolio/app/projects/ai-crop-recommendation/page.tsx#L1-L307) | Server Component | Dedicated `metadata` + JSON-LD (`BreadcrumbList`, `SoftwareApplication`) | Static case study page. |
| `/robots.txt` | [app/robots.ts](file:///E:/Portfolio/app/robots.ts#L1-L52) | Metadata Route | Disallows `/stacks/` for `*`, `Googlebot`, `Bingbot`, `Applebot`, `OAI-SearchBot`, `PerplexityBot`, `ClaudeBot`, `GPTBot`; points to `sitemap.xml` | Standard `MetadataRoute.Robots`. |
| `/sitemap.xml` | [app/sitemap.ts](file:///E:/Portfolio/app/sitemap.ts#L1-L45) | Metadata Route | Lists `/`, `/about`, `/lab`, and all 3 `/projects/*` routes with `new Date()` `lastModified` | Standard `MetadataRoute.Sitemap`. |

### Migration Notes for Routes
- All pages are static-friendly with no dynamic `[slug]` params or server-side data fetching.
- Verify `/robots.txt` and `/sitemap.xml` render properly under `vinext` and that the `/sitemap` → `/sitemap.xml` permanent redirect in `next.config.mjs` (lines 8–12) still works.
- Consider adding `app/not-found.tsx` and `app/error.tsx` in a follow-up (optional, non-blocking).

---

## 2. Components, Libraries, Shared Data & Styles

### 2.1 Components (`components/**` — 25 files)
**All 25 components declare `"use client"` at the top of the file.** None use Node.js APIs.

| Category | File | Key Dependencies |
| --- | --- | --- |
| 3D | [components/3d/LiquidNeuralCore.tsx](file:///E:/Portfolio/components/3d/LiquidNeuralCore.tsx) | `three` (WebGL inside `useEffect` with capability fallback) |
| About | [components/about/EducationSection.tsx](file:///E:/Portfolio/components/about/EducationSection.tsx) | `framer-motion`, `lucide-react` |
| Achievements | [components/achievements/AchievementsSection.tsx](file:///E:/Portfolio/components/achievements/AchievementsSection.tsx) | `framer-motion`, `lucide-react` |
| Contact | [components/contact/ContactSection.tsx](file:///E:/Portfolio/components/contact/ContactSection.tsx) | `framer-motion` |
| Contact | [components/contact/ResumeModal.tsx](file:///E:/Portfolio/components/contact/ResumeModal.tsx) | `framer-motion`, `lucide-react` |
| Experience | [components/experience/ExperienceSection.tsx](file:///E:/Portfolio/components/experience/ExperienceSection.tsx) | `framer-motion`, `lucide-react` |
| Hero | [components/hero/Hero.tsx](file:///E:/Portfolio/components/hero/Hero.tsx) | `framer-motion`, `lucide-react` |
| Layout | [components/layout/Footer.tsx](file:///E:/Portfolio/components/layout/Footer.tsx) | `lucide-react` |
| Layout | [components/layout/Navbar.tsx](file:///E:/Portfolio/components/layout/Navbar.tsx) | `framer-motion`, `lucide-react` |
| Layout | [components/layout/SmoothScroll.tsx](file:///E:/Portfolio/components/layout/SmoothScroll.tsx#L1-L52) | `next/navigation` (`usePathname`), `lenis` |
| Open Source | [components/opensource/OpenSourceSection.tsx](file:///E:/Portfolio/components/opensource/OpenSourceSection.tsx) | `framer-motion`, `lucide-react`, `@/lib/openSourceContributions`, `@/lib/analytics` |
| Open Source | [components/opensource/OrgLogos.tsx](file:///E:/Portfolio/components/opensource/OrgLogos.tsx) | Inline SVG / React |
| Projects | [components/projects/AgentSwarmVisualizer.tsx](file:///E:/Portfolio/components/projects/AgentSwarmVisualizer.tsx) | `lucide-react` |
| Projects | [components/projects/AgriGisVisualizer.tsx](file:///E:/Portfolio/components/projects/AgriGisVisualizer.tsx) | `lucide-react` |
| Projects | [components/projects/ProjectModal.tsx](file:///E:/Portfolio/components/projects/ProjectModal.tsx) | `framer-motion`, `lucide-react` |
| Projects | [components/projects/ProjectsSection.tsx](file:///E:/Portfolio/components/projects/ProjectsSection.tsx) | `framer-motion`, `lucide-react` |
| Projects | [components/projects/TorNetworkVisualizer.tsx](file:///E:/Portfolio/components/projects/TorNetworkVisualizer.tsx) | `lucide-react` |
| Resume | [components/resume/ResumePortfolio.tsx](file:///E:/Portfolio/components/resume/ResumePortfolio.tsx) | `next/link`, `lucide-react`, `OrgLogo`, `EngineeringLab` |
| Skills | [components/skills/SkillsSection.tsx](file:///E:/Portfolio/components/skills/SkillsSection.tsx) | `framer-motion`, `lucide-react` |
| Stacks | [components/stacks/EngineeringLab.tsx](file:///E:/Portfolio/components/stacks/EngineeringLab.tsx) | `lucide-react`, `@/data/stack-benchmarks.json` |
| UI | [components/ui/AmbientLighting.tsx](file:///E:/Portfolio/components/ui/AmbientLighting.tsx) | `framer-motion` (`useScroll`, `useTransform`) |
| UI | [components/ui/GlassButton.tsx](file:///E:/Portfolio/components/ui/GlassButton.tsx) | `framer-motion` |
| UI | [components/ui/GlassPanel.tsx](file:///E:/Portfolio/components/ui/GlassPanel.tsx) | `framer-motion` |
| UI | [components/ui/NoiseOverlay.tsx](file:///E:/Portfolio/components/ui/NoiseOverlay.tsx) | Pure CSS/React |
| UI | [components/ui/SectionHeader.tsx](file:///E:/Portfolio/components/ui/SectionHeader.tsx) | `framer-motion` |

### 2.2 Library Modules (`lib/**` — 4 files)
- [lib/analytics.ts](file:///E:/Portfolio/lib/analytics.ts#L1-L68): Imports `sendGAEvent` from `@next/third-parties/google`. Guards with `typeof window === "undefined"` (line 16), checks `window.gtag` directly, falls back to `sendGAEvent`, and swallows errors silently. Safe for SSR/Workers.
- [lib/openSourceContributions.ts](file:///E:/Portfolio/lib/openSourceContributions.ts#L1-L42): Imports `@/data/open-source-contributions.json` statically at build time and computes `OPEN_SOURCE_METRICS` (`mergedCount`, `incorporatedCount`, `totalContributions`, `totalRepositories`, `totalOrganizations`, `summaryStatement`). No runtime network calls.
- [lib/portfolioData.ts](file:///E:/Portfolio/lib/portfolioData.ts#L1-L402): Pure static TypeScript data object (`PORTFOLIO_DATA`). Note line 393 lists `"Vercel"` under `Tools & Platforms` skills (informational copy only).
- [lib/utils.ts](file:///E:/Portfolio/lib/utils.ts#L1-L6): `cn()` helper wrapping `clsx` and `tailwind-merge`.

### 2.3 All `next/*` and `@next/*` Imports in Runtime Code
Only 3 modules are imported across the entire app:
- `next/link`: [app/about/page.tsx:2](file:///E:/Portfolio/app/about/page.tsx#L2), [app/lab/page.tsx:4](file:///E:/Portfolio/app/lab/page.tsx#L4), [app/projects/301-super-ai-agents/page.tsx:2](file:///E:/Portfolio/app/projects/301-super-ai-agents/page.tsx#L2), [app/projects/ai-crop-recommendation/page.tsx:2](file:///E:/Portfolio/app/projects/ai-crop-recommendation/page.tsx#L2), [app/projects/tor-unveil/page.tsx:2](file:///E:/Portfolio/app/projects/tor-unveil/page.tsx#L2), [components/resume/ResumePortfolio.tsx:4](file:///E:/Portfolio/components/resume/ResumePortfolio.tsx#L4)
- `next/navigation` (`usePathname`): [components/layout/SmoothScroll.tsx:4](file:///E:/Portfolio/components/layout/SmoothScroll.tsx#L4)
- `@next/third-parties/google` (`GoogleAnalytics`, `sendGAEvent`): [app/layout.tsx:6](file:///E:/Portfolio/app/layout.tsx#L6), [lib/analytics.ts:1](file:///E:/Portfolio/lib/analytics.ts#L1)

### 2.4 Third-Party Runtime Dependencies (`package.json`)
| Package | Version | Workers/vinext Risk | Notes |
| --- | --- | --- | --- |
| `@next/third-parties` | `14.2.23` | Low | Verify `GoogleAnalytics` script tag injection under `vinext` with `NEXT_PUBLIC_GA_ID` set. |
| `next` | `^14.2.23` | Target | Replaced/shimmed by `vinext` on Cloudflare Workers. |
| `react` / `react-dom` | `^18.3.1` | Low | Standard React 18. |
| `framer-motion` | `^11.18.2` | Low | Client-only animations; verify SSR HTML output has no hydration warnings. |
| `lenis` | `^1.1.20` | Low | Instantiated strictly inside `useEffect` in `SmoothScroll.tsx`. |
| `lucide-react` | `^0.475.0` | Low | Pure SVG icon components. |
| `three` | `^0.173.0` | Low | Instantiated strictly inside `useEffect` in `LiquidNeuralCore.tsx` with WebGL detection. |
| `clsx` / `tailwind-merge` | `^2.1.1` / `^2.6.0` | None | Pure JS utilities. |

### 2.5 Data, Shared Specs, and Styles
- **`data/`**: `open-source-contributions.json`, `stack-benchmarks.json`, `stack-registry.json` — all imported statically as JSON modules.
- **`shared/`**: Canonical content JSONs (`achievements.json`, `certifications.json`, `contributions.json`, `education.json`, `experience.json`, `profile.json`, `projects.json`, `skills.json`), `shared/design/design-tokens.json`, and 3 markdown specs (`accessibility.md`, `product-requirements.md`, `seo-requirements.md`). Used by `scripts/validate_shared_content.js` and cross-stack generators; not imported by the Next.js runtime.
- **`styles/globals.css`** (189 lines): Standard Tailwind directives (`@tailwind base/components/utilities`), CSS custom properties, scrollbar styling, and Apple Liquid Glass utility classes (`.glass-1`, `.glass-2`, etc.). No external font imports or PostCSS hacks.

### 2.6 Static Assets (`public/`)
- **Root files:** `apple-touch-icon.png` (1.2 KB), `f62367b7d2574964af1c8e00fc132dde.txt` (0 KB, IndexNow verification key), `favicon.ico` (0.3 KB), `icon.png` (0.2 KB), `llms.txt` (5.9 KB), `og-image.png` (59.6 KB), `Reginald_Alfret_Resume.pdf` (124.9 KB).
- **`public/stacks/` (11 static stack previews, 228 files, ~23.29 MB total):**
  - `blazor`: 123 files, **14.13 MB** (31 `.wasm` files)
  - `nuxt`: 50 files, 2.85 MB
  - `leptos`: 8 files, 2.32 MB (3 `.wasm` files)
  - `jaspr`: 28 files, 1.24 MB
  - `angular`: 8 files, 1.21 MB
  - `buffalo`: 3 files, 0.5 MB
  - `django`: 2 files, 0.48 MB
  - `vapor`: 3 files, 0.48 MB
  - `laravel`: 1 file, 0.36 MB
  - `rails`: 1 file, 0.36 MB
  - `springboot`: 1 file, 0.36 MB
  - **Size check:** Cloudflare Workers static assets allow up to 25 MiB per individual file and 20,000 files per project on free tier (well within limits, though total `public/stacks/` is ~23.3 MB — double-check individual Blazor/Leptos WASM file sizes stay under 25 MiB).

---

## 3. Configuration Files Audit

| File | Key Findings & Migration Impact |
| --- | --- |
| [next.config.mjs](file:///E:/Portfolio/next.config.mjs#L1-L57) | • `reactStrictMode: true`, `swcMinify: true`, `outputFileTracing: false` (Next 14 options).<br>• **Redirect:** `/sitemap` → `/sitemap.xml` (permanent).<br>• **Rewrites (4):** `/stacks/:stack` → `/stacks/:stack/index.html`, `/stacks/:stack/` → `/stacks/:stack/index.html`, `/portfolio-leptos-:file*` → `/stacks/leptos/portfolio-leptos-:file*`, `/static/portfolio/:file*` → `/:file*`.<br>• **Headers (2):** `/stacks/leptos/:path*.wasm` (`Content-Type: application/wasm`, `Cache-Control: public, max-age=31536000, immutable`), `/stacks/blazor/:path*.wasm` (`Content-Type: application/wasm`).<br>• Comment on lines 35–36 notes headers were copied from `vercel.json` because Cloudflare does not read `vercel.json`.<br>• **Risk:** Verify `vinext` applies all 4 rewrites, the `/sitemap` redirect, and the `.wasm` headers for static assets (or mirror the headers in `public/_headers` if Workers static assets bypass Next config headers). |
| [vercel.json](file:///E:/Portfolio/vercel.json#L1-L26) | Only defines the same two `.wasm` header rules already moved to `next.config.mjs`. Safe to retain during dual-deployment or remove after Vercel decommission. |
| [tsconfig.json](file:///E:/Portfolio/tsconfig.json#L1-L26) | `strict: true`, `moduleResolution: "bundler"`, `resolveJsonModule: true`, `paths: { "@/*": ["./*"] }`, `include: ["next-env.d.ts", "**/*.ts", "**/*.tsx", ".next/types/**/*.ts"]`. Note `.github/workflows/cloudflare-vinext-migration.yml` (lines 76–81) automatically appends `.cloudflare/types` during `vinext init`. |
| [tailwind.config.ts](file:///E:/Portfolio/tailwind.config.ts#L1-L81) | Standard Tailwind v3 config scanning `./pages/**`, `./components/**`, `./app/**`. No custom plugins. Compatible as-is. |
| [postcss.config.js](file:///E:/Portfolio/postcss.config.js#L1-L6) | CommonJS config with `tailwindcss` and `autoprefixer`. Compatible with Vite/`vinext`. |
| [package.json](file:///E:/Portfolio/package.json#L1-L46) | Uses `pnpm` (`pnpm-lock.yaml` present). No `engines` field. Standard Next.js scripts (`dev`, `build`, `start`, `lint`, `typecheck`) plus offline sync/benchmark/validation scripts. `playwright` is in `devDependencies`. |
| [.gitignore](file:///E:/Portfolio/.gitignore#L1-L44) | Ignores `/.next/`, `/out/`, `/build`, `.vercel`, `.env*`, `scratch/`. **Missing** Cloudflare/`vinext` build outputs (`.cloudflare/`, `.vinext/`, `dist/`, `.wrangler/`) — workflow adds them automatically. |

---

## 4. `__dirname` / `__filename` & Node.js APIs Audit

### 4.1 Application Runtime Code (`app/`, `components/`, `lib/`)
**PASS — 0 occurrences** of:
- `__dirname` / `__filename`
- `node:fs`, `node:path`, `node:os`, `node:crypto`, `node:child_process`
- `fs`, `path`, `os`, `crypto`, `child_process`
- `process.cwd()`
- `Buffer.from()`

The **only** Node global referenced in runtime code is `process.env.NEXT_PUBLIC_GA_ID` in [app/layout.tsx:250-251](file:///E:/Portfolio/app/layout.tsx#L250-L251).

### 4.2 Flagged Occurrences Outside App Runtime (All Non-Blocking)

| Location | Files & Lines | Purpose | Impact on Workers |
| --- | --- | --- | --- |
| `benchmark/scripts/*.js` | `collect_metrics.js` (lines 281, 286, 291, 295, 337, 358)<br>`fix_badges.js` (line 19)<br>`validate-results.js` (line 5) | Local Node.js benchmark collection & validation scripts | **None** — never imported or bundled into the Worker. |
| `scripts/*.js` | `generate_all_canonical.js` (lines 5, 249)<br>`generate_performance_lab_section.js` (line 4)<br>`inject_performance_lab_all.js` (lines 9, 43, 296, 309, 322)<br>`measure_or_compile_benchmarks.js` (line 259)<br>`validate-stack-ecosystem.js` (lines 7, 8, 192)<br>`validate_shared_content.js` (line 4)<br>`verify_all_performance_labs.js` (lines 3, 6–17, 35, 36) | Local Node.js build/content/validation scripts | **None** — never imported or bundled into the Worker. |
| `public/stacks/blazor/_framework/dotnet.native.8.0.33.9qb2tnteic.js` | Line 8 (Emscripten minified runtime)<br>Line 17 (`var __dirname = __dirname \|\| '';`) | Precompiled .NET 8 Blazor WebAssembly client-side loader | **None** — served verbatim as a static browser asset, never executed inside the Worker isolate. |

---

## 5. Environment Variables Audit

| Variable | Where Referenced | Scope | Notes |
| --- | --- | --- | --- |
| `NEXT_PUBLIC_GA_ID` | [app/layout.tsx:250-251](file:///E:/Portfolio/app/layout.tsx#L250-L251) | Build-time / public client config | Optional Google Analytics 4 measurement ID. Present as a key in `.env.local` (value not inspected). Must be provided at build time for `vinext`/Vite (`NEXT_PUBLIC_*`) and/or configured in Cloudflare Workers CI/build env if GA4 tracking is desired. |
| `GITHUB_TOKEN` | [scripts/sync-open-source.mjs:399](file:///E:/Portfolio/scripts/sync-open-source.mjs#L399)<br>[.github/workflows/sync-open-source.yml:56](file:///E:/Portfolio/.github/workflows/sync-open-source.yml#L56) | GitHub Actions CI only | Passed automatically via `${{ github.token }}` in the scheduled workflow as an authenticated fallback if unauthenticated GitHub REST search fails. Not needed in Cloudflare Workers runtime. |
| `VERCEL_OIDC_TOKEN` | `.env.local` (key name only; value not inspected) | Local Vercel CLI artifact | **Not referenced anywhere** in `app/`, `components/`, `lib/`, `scripts/`, or `.github/workflows/`. Can be dropped when moving off Vercel. |

---

## 6. Open-Source Contribution Sync System Audit

| Component | File | Role |
| --- | --- | --- |
| GitHub Action | [.github/workflows/sync-open-source.yml](file:///E:/Portfolio/.github/workflows/sync-open-source.yml#L1-L69) | Runs daily via cron (`17 2 * * *`), on `workflow_dispatch`, and on pushes to sync-related paths. Uses Node 22, runs `test:open-source`, validates `typecheck` + `build` on non-schedule triggers, executes `sync:open-source`, and commits `data/open-source-contributions.json` if changed. |
| Sync Script | [scripts/sync-open-source.mjs](file:///E:/Portfolio/scripts/sync-open-source.mjs#L1-L483) | Queries GitHub REST Search API (`author:reginaldalfret is:pr is:merged`), preferring unauthenticated public search with `GITHUB_TOKEN` fallback. Filters exclusions from `scripts/open-source-organizations.json`, preserves curated metadata, writes atomically (`.tmp` → `rename`), and refuses to overwrite with empty/zero results. |
| Test Suite | [scripts/sync-open-source.test.mjs](file:///E:/Portfolio/scripts/sync-open-source.test.mjs#L1-L460) | 25 `node:test` unit tests covering pagination, merge validation, exclusions, deduplication, rate limits, timeouts, malformed responses, secret scanning, dry-run, filtering, and stats integrity. |
| Checked-in Dataset | [data/open-source-contributions.json](file:///E:/Portfolio/data/open-source-contributions.json) | **171 merged PRs**, **0 incorporated**, **81 distinct repositories**, **51 distinct organization labels** (dates `2026-09-23` through `2026-12-15`). |
| Runtime Loader | [lib/openSourceContributions.ts](file:///E:/Portfolio/lib/openSourceContributions.ts#L1-L42) | Static JSON import + derived `OPEN_SOURCE_METRICS`. Zero runtime API calls. |
| UI Component | [components/opensource/OpenSourceSection.tsx](file:///E:/Portfolio/components/opensource/OpenSourceSection.tsx) | Client-side filtering/search over the static dataset. |

### Migration & Data-Consistency Notes
- **Workers impact: None.** The sync runs strictly in GitHub Actions and commits static JSON. Once migrated, Cloudflare Workers Builds / GitHub deployment will rebuild from the committed JSON just as Vercel did.
- **Note on `sync-open-source.yml` line 44:** On non-schedule triggers, it runs `npm install --no-package-lock` and `npm run build` (Next.js). After migrating to `vinext` and pinning `pnpm@9.15.9` (as in `cloudflare-vinext-migration.yml`), consider updating `sync-open-source.yml` to use `pnpm install --frozen-lockfile` and also test `build:vinext`.
- **Non-blocking content discrepancies observed (pre-existing):**
  - `data/open-source-contributions.json` contains **171** merged PRs across **81** repos / **51** org strings (including casing duplicates `"OpenAI"` and `"Openai"`).
  - Hardcoded copy in [app/layout.tsx:118](file:///E:/Portfolio/app/layout.tsx#L118) and [lib/portfolioData.ts:65,83](file:///E:/Portfolio/lib/portfolioData.ts#L65) still says `"40+"` / `"40"` merged PRs.
  - Hardcoded FAQ copy in [app/about/page.tsx:376](file:///E:/Portfolio/app/about/page.tsx#L376) still says `"21"` upstream pull requests.

---

## 7. External Service Integrations

- **Google Analytics 4 (`@next/third-parties/google`):** Only active when `NEXT_PUBLIC_GA_ID` is defined at build time. Custom privacy-safe events (`resume_download`, `project_open`, `email_click`, `github_click`, `linkedin_click`, `opensource_pr_click`) in [lib/analytics.ts](file:///E:/Portfolio/lib/analytics.ts#L35-L68). No PII transmitted.
- **GitHub (outbound links + CI API):** All runtime links are static `<a href="https://github.com/...">` links. GitHub REST API is only called from the offline GitHub Action (`scripts/sync-open-source.mjs`).
- **LinkedIn / Email (`mailto:`):** Static outbound links only (`https://www.linkedin.com/in/reginaldalfret`, `mailto:reginaldalfret@gmail.com`).
- **IndexNow verification file:** `public/f62367b7d2574964af1c8e00fc132dde.txt` (served as static asset).
- **No databases, KV, R2, D1, auth providers, CMS, payment gateways, or third-party server APIs** are used by the application.

---

## 8. Risk Summary & Recommendations

| Severity | Finding | Recommendation |
| --- | --- | --- |
| **Medium** | Custom rewrites (`/stacks/:stack`, `/portfolio-leptos-:file*`, `/static/portfolio/:file*`), permanent redirect (`/sitemap` → `/sitemap.xml`), and `.wasm` `Content-Type` / `Cache-Control` headers in `next.config.mjs`. | Test every rewritten route and WASM MIME header against the deployed `vinext` Worker. If static assets served directly by Cloudflare Workers bypass Next config headers, add `public/_headers`. |
| **Medium** | `NEXT_PUBLIC_GA_ID` must be injected at build time for `GoogleAnalytics` to render. | Configure `NEXT_PUBLIC_GA_ID` as a build-time variable in the Cloudflare Workers deployment workflow / dashboard. |
| **Low** | `.github/workflows/sync-open-source.yml` uses `npm install --no-package-lock` instead of `pnpm` and only runs `next build`. | Align with `pnpm@9.15.9` and add a `vinext` build check after migration stabilizes. |
| **Low** | `public/stacks/blazor/` is 14.13 MB (123 files, 31 `.wasm`). | Confirm no individual file exceeds Cloudflare Workers' 25 MiB static asset limit. |
| **Low** | Duplicate `.gitignore` entry (`.vercel`) and missing Cloudflare/`vinext` ignores (`.cloudflare/`, `.vinext/`, `dist/`, `.wrangler/`). | Let `cloudflare-vinext-migration.yml` append the missing ignore entries and optionally dedupe `.vercel`. |
| **Info** | Pre-existing hardcoded PR counts (`40`, `21`) vs live dataset (`171`), plus `"OpenAI"`/`"Openai"` casing in `data/open-source-contributions.json`. | Track separately from the infrastructure migration. |
