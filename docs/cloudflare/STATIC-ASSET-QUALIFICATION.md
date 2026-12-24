# Static Assets & Twelve-Stack Engineering Lab Qualification

**Repository:** `reginaldalfret/portfolio-website` (`E:\Portfolio`)
**Migration target:** Vercel -> Cloudflare Workers (`vinext`) with Cloudflare Workers Static Assets
**Audit scope:** `public/` (all root assets, `public/assets/`, `public/stacks/`), `data/stack-registry.json`, `data/stack-benchmarks.json`, `components/stacks/EngineeringLab.tsx`, `app/lab/`, `next.config.mjs`, `vercel.json`, and stack references in `app/` and `components/`.

---

## Executive Summary

| Check | Result | Cloudflare Workers Static Assets Limit / Requirement |
| --- | --- | --- |
| Total files under `public/` | **278 files** | Well within Workers Static Assets free/paid file count limits (20,000 / 100,000 files) |
| Total size under `public/` | **25,715,773 bytes (24.52 MiB)** | Cumulative size is manageable; no single file approaches the limit |
| Largest single file | **`stacks/blazor/_framework/dotnet.native.wasm` — 2,921,027 bytes (2.786 MiB)** | **25 MiB** per-file limit — **PASS** (11.1% of limit) |
| Files > 1 MiB | **4 files** (all under `public/stacks/blazor/_framework/`) | All well under 25 MiB |
| `.wasm` files | **34 files — 7,337,324 bytes (7.00 MiB)** | Requires explicit `Content-Type: application/wasm` header (plus immutable caching for Leptos) |
| Pre-compressed duplicates | **39 `.br` (2.419 MiB) + 40 `.gz` (3.045 MiB)** | All in `public/stacks/blazor/_framework/`; Cloudflare serves Brotli/Gzip automatically |
| Source maps (`.map`) | **0 files** | None present |
| `next.config.mjs` rewrites | **4 rewrite rules** | **CRITICAL:** Must be preserved/handled in Workers/vinext or replaced by Cloudflare-compatible routing/static structure |
| `vercel.json` / `next.config.mjs` headers | **2 `.wasm` header rules** | Cloudflare does **not** read `vercel.json`; no `public/_headers`, `public/_redirects`, `wrangler.jsonc`, or `wrangler.toml` currently exist |

**Overall verdict:** **PASS WITH MIGRATION ACTIONS.** All 278 static assets fit comfortably inside Cloudflare Workers Static Assets size and file-count limits. However, routing (`/stacks/:stack`, `/stacks/:stack/`, `/static/portfolio/:file*`, `/portfolio-leptos-:file*`) and WebAssembly MIME/cache headers (`application/wasm`) must be explicitly verified under `vinext` / Cloudflare Workers, and stale build artifacts / pre-compressed Blazor duplicates represent a significant optional cleanup opportunity (~8+ MiB saved).

---

## 1. `public/` Top-Level & Total Asset Inventory

| Segment | File Count | Total Bytes | Total MiB | Notes |
| --- | ---: | ---: | ---: | --- |
| `public/` (root files) | 7 | 196,799 | 0.188 | Favicon, icons, OG image, resume PDF, `llms.txt`, IndexNow key |
| `public/assets/` | 43 | 63,729 | 0.061 | 3 badge SVGs (`assets/badges/`) + 40 company/tech logo SVGs (`assets/logos/`) |
| `public/stacks/` | 228 | 25,455,245 | 24.276 | 11 static stack preview directories |
| **Total `public/`** | **278** | **25,715,773** | **24.524** | Exact reconciliation of all files on disk |

### Root Files (`public/*`)

| File | Bytes | Purpose / Notes |
| --- | ---: | --- |
| `Reginald_Alfret_Resume.pdf` | 127,848 | Primary resume PDF (also duplicated inside several stack folders) |
| `og-image.png` | 61,047 | Open Graph / Twitter card image (`1200×630` referenced in `app/lab/layout.tsx`) |
| `llms.txt` | 6,084 | LLM crawler metadata file |
| `apple-touch-icon.png` | 1,268 | Apple touch icon |
| `favicon.ico` | 270 | Primary favicon |
| `icon.png` | 248 | Site icon |
| `f62367b7d2574964af1c8e00fc132dde.txt` | 34 | Search engine verification key (duplicated in `public/stacks/nuxt/`) |

### `public/assets/`

- `assets/badges/` (3 SVG files): `1st-place.svg` (563 B), `projects.svg` (549 B), `prs-merged.svg` (555 B).
- `assets/logos/` (40 SVG files): `adobe.svg` through `vercel.svg` (largest: `salesforce.svg` at 10,463 B; smallest: `vercel.svg` at 131 B).

---

## 2. Twelve-Stack Engineering Lab Registry & Asset Matrix

The Engineering Lab (`app/lab/page.tsx`, `app/lab/layout.tsx`, `components/stacks/EngineeringLab.tsx`) reads:
- `data/stack-registry.json` — 12 framework entries (1 primary Next.js app + 11 preview routes under `/stacks/<id>`).
- `data/stack-benchmarks.json` — 12 benchmark entries (1,370 lines, 10 trials per stack metadata).

| # | ID | Name | Category | Registry `previewRoute` | On-Disk Location | Files | Total Bytes | Total MiB | Largest File | Largest Bytes (MiB) |
| ---: | --- | --- | --- | --- | --- | ---: | ---: | ---: | --- | ---: |
| 1 | `nextjs` | Next.js 14 | Edge SSR | `/` | Primary app (`app/`) | — | — | — | — | — |
| 2 | `nuxt` | Nuxt 3 | Hydrated SSR | `/stacks/nuxt` | `public/stacks/nuxt/` | 50 | 2,983,587 | 2.845 | `index.html` | 377,367 (0.360) |
| 3 | `django` | Django 6 | Server MVT | `/stacks/django` | `public/stacks/django/` | 2 | 505,215 | 0.482 | `index.html` | 377,367 (0.360) |
| 4 | `springboot` | Spring Boot 3 | Server MVC | `/stacks/springboot` | `public/stacks/springboot/` | 1 | 377,354 | 0.360 | `index.html` | 377,354 (0.360) |
| 5 | `laravel` | Laravel 11 | Server MVC | `/stacks/laravel` | `public/stacks/laravel/` | 1 | 377,354 | 0.360 | `index.html` | 377,354 (0.360) |
| 6 | `rails` | Ruby on Rails 8 | Server MVC | `/stacks/rails` | `public/stacks/rails/` | 1 | 377,369 | 0.360 | `index.html` | 377,369 (0.360) |
| 7 | `angular` | Angular 19 | Client SPA | `/stacks/angular` | `public/stacks/angular/` | 8 | 1,265,103 | 1.206 | `index.html` | 377,360 (0.360) |
| 8 | `blazor` | Blazor WASM | Client WASM | `/stacks/blazor` | `public/stacks/blazor/` | 123 | 14,812,694 | 14.126 | `_framework/dotnet.native.wasm` | 2,921,027 (2.786) |
| 9 | `buffalo` | Go Buffalo | Native Server | `/stacks/buffalo` | `public/stacks/buffalo/` | 3 | 520,288 | 0.496 | `index.html` | 377,354 (0.360) |
| 10 | `leptos` | Leptos 0.7 | Client WASM | `/stacks/leptos` | `public/stacks/leptos/` | 8 | 2,428,634 | 2.316 | `portfolio-leptos-2e81afb124cab55e_bg.wasm` | 626,177 (0.597) |
| 11 | `jaspr` | Jaspr Web | Client SPA | `/stacks/jaspr` | `public/stacks/jaspr/` | 28 | 1,300,878 | 1.241 | `index.html` | 377,365 (0.360) |
| 12 | `vapor` | Vapor 4 | Async Server | `/stacks/vapor` | `public/stacks/vapor/` | 3 | 506,769 | 0.483 | `index.html` | 377,363 (0.360) |

---

## 3. File Extensions & Largest Files

### Extension Breakdown (all `public/`)

| Extension | Count | Total Bytes | Total MiB |
| --- | ---: | ---: | ---: |
| `.wasm` | 34 | 7,337,324 | 6.997 |
| `.html` | 23 | 5,398,582 | 5.148 |
| `.gz` | 40 | 3,193,336 | 3.045 |
| `.js` | 23 | 3,015,450 | 2.876 |
| `.dat` | 3 | 2,614,416 | 2.493 |
| `.br` | 39 | 2,535,996 | 2.419 |
| `.pdf` | 9 | 1,150,632 | 1.097 |
| `.css` | 9 | 149,766 | 0.143 |
| `.yaml` | 5 | 82,457 | 0.079 |
| `.ico` | 8 | 68,016 | 0.065 |
| `.svg` | 44 | 67,398 | 0.064 |
| `.png` | 4 | 65,189 | 0.062 |
| `.json` | 25 | 13,454 | 0.013 |
| `.fbs` | 1 | 10,982 | 0.010 |
| `.txt` | 4 | 6,176 | 0.006 |
| `.md` | 5 | 5,595 | 0.005 |
| `.manifest` | 1 | 1,004 | 0.001 |
| `.trunk-lock` | 1 | 0 | 0.000 |

### Files ≥ 1 MiB (4 files)

| Path (relative to `public/`) | Bytes | MiB |
| --- | ---: | ---: |
| `stacks/blazor/_framework/dotnet.native.wasm` | 2,921,027 | 2.786 |
| `stacks/blazor/_framework/System.Private.CoreLib.wasm` | 1,389,845 | 1.325 |
| `stacks/blazor/_framework/dotnet.native.wasm.gz` | 1,164,376 | 1.110 |
| `stacks/blazor/_framework/icudt_no_CJK.dat` | 1,107,168 | 1.056 |

### Notable Large Files Below 1 MiB

- `stacks/blazor/_framework/icudt_CJK.dat` — 956,416 bytes (0.912 MiB)
- `stacks/blazor/_framework/dotnet.native.wasm.br` — 951,328 bytes (0.907 MiB)
- `stacks/leptos/portfolio-leptos-2e81afb124cab55e_bg.wasm` — 626,177 bytes (0.597 MiB)
- `stacks/leptos/portfolio-leptos-a6611177ca3bc1ec_bg.wasm` — 625,937 bytes (0.597 MiB)
- `stacks/leptos/portfolio-leptos-101f7b4b42eb68f0_bg.wasm` — 625,569 bytes (0.597 MiB)
- `stacks/blazor/_framework/icudt_EFIGS.dat` — 550,832 bytes (0.525 MiB)
- `stacks/blazor/_framework/System.Private.CoreLib.wasm.gz` — 547,015 bytes (0.522 MiB)
- `stacks/blazor/_framework/System.Private.CoreLib.wasm.br` — 449,804 bytes (0.429 MiB)

Noteworthy extensions:
- **0 `.map` files** across `public/`.
- **0 `.woff` / `.woff2` / `.ttf` / `.jpg` / `.webp` / `.mjs`** files across `public/`.
- **8 duplicate `Reginald_Alfret_Resume.pdf` copies** inside `stacks/` (127,848 bytes each = 1,022,784 bytes) in addition to the root `public/Reginald_Alfret_Resume.pdf`.

---

## 4. Complete WebAssembly (`.wasm`) Inventory & Header Requirements

**Total `.wasm` files:** 34 files, **7,337,324 bytes (7.00 MiB)**.

### Blazor (`public/stacks/blazor/_framework/` — 31 `.wasm` files)

All 31 assemblies match `blazor.boot.json` (`wasmNative` + 30 `assembly` entries):

| File | Bytes | MiB |
| --- | ---: | ---: |
| `dotnet.native.wasm` | 2,921,027 | 2.786 |
| `System.Private.CoreLib.wasm` | 1,389,845 | 1.325 |
| `System.Text.Json.wasm` | 325,397 | 0.310 |
| `Microsoft.AspNetCore.Components.wasm` | 196,373 | 0.187 |
| `PortfolioBlazor.wasm` | 110,869 | 0.106 |
| `Microsoft.AspNetCore.Components.WebAssembly.wasm` | 68,373 | 0.065 |
| `System.Private.Uri.wasm` | 57,109 | 0.054 |
| `Microsoft.Extensions.DependencyInjection.wasm` | 40,725 | 0.039 |
| `Microsoft.AspNetCore.Components.Web.wasm` | 40,213 | 0.038 |
| `Microsoft.JSInterop.wasm` | 38,165 | 0.036 |
| `System.Runtime.InteropServices.JavaScript.wasm` | 32,021 | 0.031 |
| `System.Text.Encodings.Web.wasm` | 28,949 | 0.028 |
| `Microsoft.Extensions.Logging.Abstractions.wasm` | 23,317 | 0.022 |
| `System.Linq.wasm` | 18,197 | 0.017 |
| `System.Collections.Concurrent.wasm` | 17,173 | 0.016 |
| `Microsoft.Extensions.Logging.wasm` | 16,149 | 0.015 |
| `Microsoft.Extensions.Options.wasm` | 14,613 | 0.014 |
| `Microsoft.Extensions.DependencyInjection.Abstractions.wasm` | 13,589 | 0.013 |
| `System.Text.RegularExpressions.wasm` | 13,589 | 0.013 |
| `System.Console.wasm` | 13,077 | 0.012 |
| `System.Memory.wasm` | 12,565 | 0.012 |
| `Microsoft.Extensions.Primitives.wasm` | 10,005 | 0.010 |
| `System.Collections.wasm` | 8,469 | 0.008 |
| `Microsoft.Extensions.Configuration.Json.wasm` | 7,957 | 0.008 |
| `Microsoft.JSInterop.WebAssembly.wasm` | 7,957 | 0.008 |
| `Microsoft.Extensions.Configuration.wasm` | 7,445 | 0.007 |
| `System.Net.Http.wasm` | 7,445 | 0.007 |
| `Microsoft.Extensions.Configuration.Abstractions.wasm` | 5,397 | 0.005 |
| `System.Runtime.wasm` | 5,397 | 0.005 |
| `System.Net.Primitives.wasm` | 4,373 | 0.004 |
| `System.ComponentModel.wasm` | 3,861 | 0.004 |

### Leptos (`public/stacks/leptos/` — 3 `.wasm` files)

| File | Bytes | MiB |
| --- | ---: | ---: |
| `portfolio-leptos-101f7b4b42eb68f0_bg.wasm` | 625,569 | 0.597 |
| `portfolio-leptos-2e81afb124cab55e_bg.wasm` | 626,177 | 0.597 |
| `portfolio-leptos-a6611177ca3bc1ec_bg.wasm` | 625,937 | 0.597 |

### Header Parity Requirement (`vercel.json` vs `next.config.mjs` vs Cloudflare)

Both `vercel.json` and `next.config.mjs` specify identical header rules:
1. `/stacks/leptos/:path*.wasm` → `Content-Type: application/wasm` and `Cache-Control: public, max-age=31536000, immutable`
2. `/stacks/blazor/:path*.wasm` → `Content-Type: application/wasm`

Because Cloudflare Workers Static Assets does **not** read `vercel.json`, and no `public/_headers` file exists yet, verify during `vinext` build/deploy that either:
- `next.config.mjs` `headers()` rules are applied to static asset responses by `vinext`, **or**
- an explicit `public/_headers` file is added covering `/stacks/leptos/*.wasm` and `/stacks/blazor/_framework/*.wasm`.

---

## 5. Rewrites, Iframe `src` Paths, and Root-Relative Path Audit

### Configured Rewrites in `next.config.mjs`

| Source Pattern | Destination | Why It Matters on Cloudflare Workers |
| --- | --- | --- |
| `/stacks/:stack` | `/stacks/:stack/index.html` | **CRITICAL:** All 11 iframe `src` attributes in `components/resume/ResumePortfolio.tsx` and all 11 `previewRoute` values in `data/stack-registry.json` omit the trailing slash (e.g., `/stacks/nuxt`, `/stacks/blazor`). |
| `/stacks/:stack/` | `/stacks/:stack/index.html` | Serves directory index with trailing slash. |
| `/portfolio-leptos-:file*` | `/stacks/leptos/portfolio-leptos-:file*` | Legacy root-level Leptos asset path rewrite. |
| `/static/portfolio/:file*` | `/:file*` | **CRITICAL:** Every single one of the 11 `public/stacks/*/index.html` files uses `/static/portfolio/favicon.ico` and `/static/portfolio/Reginald_Alfret_Resume.pdf` (5 hits per file = 55 total lines across `public/stacks/`). Without this rewrite, those assets 404. |

### `iframe` & Route References in Application Code

- `components/resume/ResumePortfolio.tsx` embeds all 11 stack previews using extensionless root-relative paths:
  `/stacks/nuxt`, `/stacks/django`, `/stacks/springboot`, `/stacks/laravel`, `/stacks/rails`, `/stacks/angular`, `/stacks/blazor`, `/stacks/buffalo`, `/stacks/leptos`, `/stacks/jaspr`, `/stacks/vapor`.
- `app/lab/page.tsx` renders an iframe with `src={activeStackInfo.previewRoute}` from `data/stack-registry.json` (same 11 extensionless paths, plus `/` for Next.js).
- `app/robots.ts` disallows `/stacks/` across 8 user-agent rules.

### Static HTML Findings in `public/stacks/*/index.html`

All 11 `public/stacks/<stack>/index.html` files (~377.4 KB each) were scanned:
- Each references `/static/portfolio/favicon.ico` and `/static/portfolio/Reginald_Alfret_Resume.pdf` (including `#view=FitH` in an `<iframe>`/`<embed>`/`src` attribute).
- Each links to `/` and to the other 10 `/stacks/<id>` routes without trailing slashes.
- Each loads external `https://cdn.tailwindcss.com` via `<script src="...">`.
- None of the 11 top-level `public/stacks/<stack>/index.html` files contain a `<base>` tag.
- **Important architectural observation:** None of the 11 top-level `public/stacks/<stack>/index.html` files currently load their framework's own bundled JS/CSS/WASM entrypoints (`main-*.js`, `dotnet.js`, `portfolio-leptos-*.js`, `_nuxt/*`, or `main.client.dart.js`). Only `public/stacks/nuxt/200.html` and the nested `public/stacks/nuxt/stacks/*/index.html` pages reference `/stacks/nuxt/_nuxt/entry.DzjeRKJP.css` and `/stacks/nuxt/_nuxt/DCx9zbb1.js` (with `app.baseURL: "/stacks/nuxt/"`).

---

## 6. Hygiene & Optimization Opportunities (Optional, Non-Blocking)

These do **not** block migration, but cleaning them up would reduce bundle size and eliminate dead files:

1. **Stale/unreferenced files in `public/stacks/blazor/_framework/`:**
   - 39 `.br` files (2,535,996 bytes / 2.419 MiB) and 40 `.gz` files (3,193,336 bytes / 3.045 MiB) — **5.46 MiB total**. Cloudflare's edge automatically compresses responses; shipping `.br`/`.gz` alongside uncompressed files inflates static asset upload count and size.
   - `PortfolioBlazor.pdb.gz` (25,865 bytes) debug symbols.
2. **Multiple hashed builds in `public/stacks/leptos/`:**
   - 3 `portfolio-leptos-*_bg.wasm` files (~626 KB each, ~1.25 MB extra) and 0-byte `.trunk-lock`.
   - `portfolio-leptos-707dbf2c102f1def.js` falls back to `new URL('portfolio-leptos_bg.wasm', import.meta.url)` (unhashed name), which does not match any of the 3 hashed filenames on disk.
3. **Multiple hashed builds in `public/stacks/angular/`:**
   - 4 `main-*.js` bundles (`194,224`, `194,561`, `193,255`, `162,569` bytes).
4. **Multiple hashed builds & nested prerendered routes in `public/stacks/nuxt/`:**
   - 5 `entry.*.css` files and 7 `_nuxt/builds/meta/*.json` build manifests; `200.html` and nested `stacks/<other>/index.html` reference buildId `89c30452-fd50-4249-9c15-373cb5319a5f` (`entry.DzjeRKJP.css`, `DCx9zbb1.js`).
   - Duplicate `f62367b7d2574964af1c8e00fc132dde.txt` (also at `public/` root).
5. **Dev/source metadata in `public/stacks/jaspr/`:**
   - `packages/` includes Dart SDK/analyzer dev files (`.md`, `.yaml`, `.fbs`, `live_reload_client.js`, `.dart_tool/package_config.json`, `.build.manifest`).
6. **Duplicate resume PDFs:**
   - `Reginald_Alfret_Resume.pdf` (127,848 bytes) is copied into 8 stack directories (1.02 MB of duplication) in addition to `public/Reginald_Alfret_Resume.pdf`.

---

## 7. Pre-Cutover Verification Checklist (Cloudflare Workers / `vinext`)

- [ ] Verify `GET /stacks/<stack>` (no trailing slash) returns `200 OK` with the corresponding HTML for all 11 stacks (`nuxt`, `django`, `springboot`, `laravel`, `rails`, `angular`, `blazor`, `buffalo`, `leptos`, `jaspr`, `vapor`).
- [ ] Verify `GET /stacks/<stack>/` (with trailing slash) returns `200 OK` for all 11 stacks.
- [ ] Verify `GET /static/portfolio/favicon.ico` and `GET /static/portfolio/Reginald_Alfret_Resume.pdf` resolve cleanly via rewrite (or update HTML refs to `/favicon.ico` and `/Reginald_Alfret_Resume.pdf`).
- [ ] Verify `GET /portfolio-leptos-<file>` rewrite resolves to `/stacks/leptos/portfolio-leptos-<file>`.
- [ ] Verify `Content-Type: application/wasm` is returned on `/stacks/blazor/_framework/dotnet.native.wasm` and `/stacks/leptos/portfolio-leptos-2e81afb124cab55e_bg.wasm`.
- [ ] Verify `Cache-Control: public, max-age=31536000, immutable` is returned on `/stacks/leptos/*.wasm`.
- [ ] Verify root assets return `200 OK`: `/favicon.ico`, `/icon.png`, `/apple-touch-icon.png`, `/og-image.png`, `/Reginald_Alfret_Resume.pdf`, `/llms.txt`, `/f62367b7d2574964af1c8e00fc132dde.txt`, `/assets/badges/1st-place.svg`, `/assets/logos/cloudflare.svg`.
- [ ] Verify `/lab` loads and clicking "Launch ... View" loads iframes without console errors or 404s.
