# Cloudflare Workers Remote Preview Qualification Report

**Date:** `2026-12-24`  
**Status:** **CLOUDFLARE REMOTE PREVIEW QUALIFIED**  
**Branch:** `migration/cloudflare-workers-vinext`  
**Base Commit Verified:** `6263ee4`  
**Worker Name:** `reginaldalfret-portfolio`  
**Remote Preview URL:** `https://reginaldalfret-portfolio.truprove-reginaldalfret.workers.dev`  
**Worker Version ID:** `8f2c3509-41ea-46bc-9ea9-1aac9202c2b4`  
**Worker Startup Time:** `39 ms`  
**Upload Size:** `1479.49 KiB / gzip: 435.54 KiB` (122 ES modules; 279 new assets uploaded, 18 already uploaded)  
**Production Domain (`reginaldalfret.tech`):** **Untouched** — continues serving from Vercel (`ea9092ea364993eb.vercel-dns-017.com`).

---

## 1. Remote HTTP & WebAssembly Verification

| Endpoint / Asset | Status | Content-Type | Cache-Control / Redirect |
| --- | :---: | --- | --- |
| `/` | 200 | `text/html; charset=utf-8` | — |
| `/about` | 200 | `text/html; charset=utf-8` | — |
| `/lab` | 200 | `text/html; charset=utf-8` | — |
| `/projects/301-super-ai-agents` | 200 | `text/html; charset=utf-8` | — |
| `/projects/ai-crop-recommendation` | 200 | `text/html; charset=utf-8` | — |
| `/projects/tor-unveil` | 200 | `text/html; charset=utf-8` | — |
| `/robots.txt` | 200 | `text/plain` | — |
| `/sitemap.xml` | 200 | `application/xml` | — |
| `/sitemap` | 308 | — | `→ /sitemap.xml` |
| `/stacks/nuxt` … `/stacks/vapor` (all 11) | 200 | `text/html` | — |
| `/stacks/nuxt/` | 308 | — | `→ /stacks/nuxt` |
| `/static/portfolio/favicon.ico` | 200 | `image/vnd.microsoft.icon` | — |
| `/portfolio-leptos-707dbf2c102f1def.js` | 200 | `text/javascript` | — |
| `/stacks/leptos/portfolio-leptos-101f7b4b42eb68f0_bg.wasm` | 200 | `application/wasm` | `public, max-age=31536000, immutable` |
| `/stacks/leptos/portfolio-leptos-2e81afb124cab55e_bg.wasm` | 200 | `application/wasm` | `public, max-age=31536000, immutable` |
| `/stacks/leptos/portfolio-leptos-a6611177ca3bc1ec_bg.wasm` | 200 | `application/wasm` | `public, max-age=31536000, immutable` |
| `/stacks/blazor/_framework/dotnet.native.wasm` | 200 | `application/wasm` | `public, max-age=0, must-revalidate` |

---

## 2. Playwright Remote Qualification (`scripts/qualify-cloudflare.mjs`)

- **App Router routes (6/6):** All `200 OK`, `0` console errors, `0` page errors.
- **Engineering Lab (`/lab`):** `12 / 12` stack implementations detected.
- **Direct `/stacks/*` routes (11/11):** All `200 OK`, `0` page errors, `0` failed requests.
- **Responsive viewports:** `mobile` (`390×844`), `tablet` (`768×1024`), `desktop` (`1440×900`) — `horizontalOverflow: false` on all three.
- **SEO parity vs live Vercel (`https://reginaldalfret.tech`):** 100% match on `<title>`, `<meta name="description">` length, `<link rel="canonical">`, `og:title`, `twitter:card`, JSON-LD `<script>` count, and `<h1>`.

---

## 3. GitHub Actions CI & Automation Status

- **`Cloudflare Workers Migration Qualification`:** Run `51595676007` on `6263ee4` — **SUCCESS** (`1m8s`).
- **`Sync Open Source Contributions`:** Restricted to `main` branch pushes (`478feec`) and uses locked `pnpm`.
- **Repository Variable `CLOUDFLARE_ACCOUNT_ID`:** Configured (`2d09f8dde5b63c95556071d8a8fdcfbe`).
- **Repository Secret `CLOUDFLARE_API_TOKEN`:** Not yet configured (remote preview deployed using the existing authenticated local Wrangler OAuth session). Adding this secret enables automatic CI deployments on future pushes to `migration/cloudflare-workers-vinext`.

---

## 4. Known Non-Blocking Findings

1. **Pre-existing SVG `<path>` warning in static stack HTMLs:** Console error `Error: <path> attribute d: Expected number, "…46 16.754 7.773 C 16.754 8.353 1…"` inside the generated static stack HTML templates (exists identically in `public/stacks/*`, unrelated to Cloudflare Workers).
2. **Aborted RSC prefetches during rapid route transitions:** Playwright logged `net::ERR_ABORTED` on cancelled `?_rsc=` prefetches when navigating immediately to the next route (normal browser cancellation, not server errors).
3. **Cold SSR TTFB (`--cdn-cache=none`):** Documented in [`PERFORMANCE-COMPARISON.md`](./PERFORMANCE-COMPARISON.md). Can be optimized by enabling `--cdn-cache=static-assets` or `--cdn-cache=workers-cache`.
