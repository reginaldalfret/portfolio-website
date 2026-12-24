# Cloudflare Workers Preview Qualification Report

**Date:** `2026-12-24`  
**Branch:** `migration/cloudflare-workers-vinext`  
**Local `workerd` Preview:** `http://localhost:4173` (verified via `vite preview`)  
**Remote `workers.dev` Preview:** **Pending deployment credentials** — `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` are not yet set in GitHub Actions repository secrets. Expected URL once deployed: `https://reginaldalfret-portfolio.truprove-reginaldalfret.workers.dev`.  
**Production Domain (`reginaldalfret.tech`):** **Untouched** — continues serving from Vercel (`ea9092ea364993eb.vercel-dns-017.com`).

---

## 1. Automated Verification Summary

| Check | Result | Evidence |
| --- | :---: | --- |
| `pnpm run test:open-source` | **PASS** | 25/25 tests passed |
| `pnpm run validate:content` | **PASS** | All 8 JSON content files valid (70 contributions) |
| `pnpm run typecheck` (before & after `cf workers types`) | **PASS** | Zero TypeScript errors |
| `pnpm run build` (original Next.js 14) | **PASS** | 11/11 static routes prerendered |
| `pnpm run build:vinext` (`vinext` + Vite + Cloudflare) | **PASS** | 5-step RSC/SSR/client Worker bundle built cleanly |
| Local `workerd` HTTP route matrix | **PASS** | All 6 App routes, 11 `/stacks/*` routes, `/robots.txt`, `/sitemap.xml`, `/static/portfolio/favicon.ico` return `200`; `/sitemap` & `/stacks/nuxt/` return `308` |
| WebAssembly MIME & caching headers | **PASS** | `dotnet.native.wasm`: `200`, `content-type: application/wasm` (single header). All 3 Leptos `.wasm`: `200`, `content-type: application/wasm`, `cache-control: public, max-age=31536000, immutable` |
| Playwright App Router routes (6/6) | **PASS** | 0 console errors, 0 page errors, 100% SEO metadata parity vs live Vercel |
| Playwright `/lab` 12-stack verification | **PASS** | 12/12 stack implementations detected |
| Playwright `/stacks/*` direct routes (11/11) | **PASS** | All return `200`, 0 page errors, 0 failed requests |
| Responsive viewports (mobile `390×844`, tablet `768×1024`, desktop `1440×900`) | **PASS** | `horizontalOverflow: false` on all 3 viewports |

---

## 2. Exact SEO Parity Check (Worker vs Vercel)

All 6 App Router routes matched live Vercel production identically on:
- `<title>`
- `<meta name="description">` length (`137`, `216`, `238`, `229`, `212`, `220`)
- `<link rel="canonical">`
- `<meta property="og:title">`
- `<meta name="twitter:card">` (`summary_large_image`)
- JSON-LD `<script type="application/ld+json">` count (`1`, `2`, `1`, `2`, `2`, `2`)
- `<h1>` text

---

## 3. Non-Blocking Issues Observed

1. **Pre-existing SVG `<path>` warning in static stack HTMLs:** Console error `Error: <path> attribute d: Expected number, "…46 16.754 7.773 C 16.754 8.353 1…"` inside the generated static stack HTML templates (exists identically in `public/stacks/*`, unrelated to Cloudflare Workers).
2. **Remote `workers.dev` preview pending secrets:** Once `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` are added to GitHub Actions secrets, pushing to `migration/cloudflare-workers-vinext` (or triggering `workflow_dispatch`) will deploy to `workers.dev` automatically.
3. **One aborted RSC prefetch on `/projects/ai-crop-recommendation`:** `/?_rsc=...` reported `net::ERR_ABORTED` when navigating immediately to the next route in Playwright — normal browser navigation cancellation, not a server error.
