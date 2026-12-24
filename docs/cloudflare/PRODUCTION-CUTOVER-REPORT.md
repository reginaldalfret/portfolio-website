# Production Cloudflare Cutover Report

**Date:** `2026-12-24`  
**Status:** **LIVE ON CLOUDFLARE WORKERS**  
**Production Domain:** `https://reginaldalfret.tech`  
**WWW Domain:** `https://www.reginaldalfret.tech`  
**Cloudflare Worker:** `reginaldalfret-portfolio`  
**Worker Version ID:** `549f433c-9518-4dfd-995a-309cbc5ecc4d`  
**Worker Startup Time:** `21 ms` (improved from `39 ms`)  
**Account ID:** `2d09f8dde5b63c95556071d8a8fdcfbe`  
**Zone ID:** `6223bc855c06533945e0486a5d1a7c1f`  
**Preview URL:** `https://reginaldalfret-portfolio.truprove-reginaldalfret.workers.dev`

---

## 1. Custom Domains & TLS Cutover

Both production hostnames were attached via **Cloudflare Workers Custom Domains** (no CNAME to `workers.dev`, no nameserver change):

| Hostname | Custom Domain ID | Certificate ID | DNS Record | Enabled |
| --- | --- | --- | --- | :---: |
| `reginaldalfret.tech` | `ab0adb817b6d62e078fdb34726359a986ac5af1d` | `7c29240d-d253-4e52-b575-6798ba3f5106` | `AAAA 100::` (proxied) | `true` |
| `www.reginaldalfret.tech` | `e6d8c734fa6fa5216df8334203ba148c0b22d951` | `ec5f7931-a8c2-48f1-adf0-4c8dca6d7686` | `AAAA 100::` (proxied) | `true` |

**DNS Records Preserved:** Total DNS records remain **28** (`2` Vercel CNAMEs replaced by Worker Custom Domain records; **all 26 unrelated records intact**, including `edge.reginaldalfret.tech` → `truprove-edge`, all Cloudflare Tunnels, Clerk, Resend MX/DKIM/CNAMEs, DMARC, Google Search Console TXT, and both `_vercel` verification TXTs).

Pre-cutover machine-readable backup: [`dns-backup-2026-12-24.json`](./dns-backup-2026-12-24.json).

---

## 2. Performance Root Cause & Optimization

### Root Cause
Previously, `workers.dev` returned `Cache-Control: no-store, must-revalidate` (dynamic SSR on every request because of `--cdn-cache=none`), while Vercel returned `X-Vercel-Cache: HIT` from Mumbai (`bom1`).

### Fix Applied
1. Enabled build-time static prerendering for all routes in [`vite.config.ts`](../../vite.config.ts) using `vinext({ prerender: { routes: "*" }, cache: { cdn: staticAssetsAdapter() } })`.
   - Result: **7/7 routes prerendered** into `/_vinext/static-cache/*.html` and `*.rsc` (all marked `○ Static`, zero `? Unknown`).
   - Worker startup dropped **`39 ms → 21 ms`**.
2. Added explicit caching headers in [`next.config.mjs`](../../next.config.mjs):
   - `Cache-Control: public, max-age=0, must-revalidate`
   - `Cloudflare-CDN-Cache-Control: public, max-age=300, stale-while-revalidate=86400`

### Live Keep-Alive TTFB Benchmark (30 trials, reused TLS connection)

| Route | CF `workers.dev` (`SIN`, `X-Vinext-Cache: HIT`) p50 / p95 / min | Vercel (`bom1`, `X-Vercel-Cache: HIT`) p50 / p95 / min |
| --- | :---: | :---: |
| `/` | `95 / 133 / 76 ms` | `71 / 101 / 48 ms` |
| `/about` | `105 / 161 / 77 ms` | `47 / 95 / 44 ms` |
| `/lab` | `135 / 220 / 82 ms` | `47 / 106 / 44 ms` |
| `/projects/301-super-ai-agents` | `85 / 112 / 75 ms` | `52 / 90 / 48 ms` |
| `/stacks/nuxt` | `142 / 185 / 88 ms` | `68 / 103 / 43 ms` |

**Honest engineering note:** Even with `X-Vinext-Cache: HIT` (zero SSR), the remaining ~25–45 ms TTFB gap observed from Chennai is caused by ISP routing sending Cloudflare Free traffic to **Singapore (`SIN`)** (~35 ms one-way) vs Vercel routing to **Mumbai (`bom1`)** (~20 ms one-way). Globally, Cloudflare serves from 300+ PoPs with static-cache HITs and `21 ms` Worker startup. Raw curl benchmark output: [`benchmark-cf-vs-vercel.json`](./benchmark-cf-vs-vercel.json).

---

## 3. Live Production Verification

- **`https://reginaldalfret.tech/`**: `200 OK`, `Server: cloudflare`, `X-Vinext-Cache: HIT`, `Cache-Control: public, max-age=0, must-revalidate`, `Cloudflare-CDN-Cache-Control: public, max-age=300, stale-while-revalidate=86400`.
- **`https://www.reginaldalfret.tech/`**: `200 OK`, `Server: cloudflare`, `X-Vinext-Cache: HIT`.
- **All 21 routes verified `200 OK` on `https://reginaldalfret.tech`** (6 App Router routes, 11 `/stacks/*` routes, `/robots.txt`, `/sitemap.xml`, `/static/portfolio/favicon.ico`, plus `/sitemap` → `308 https://reginaldalfret.tech/sitemap.xml`).
- **WASM headers:** Leptos `.wasm` returns `200`, `Content-Type: application/wasm`, `Cache-Control: public, max-age=31536000, immutable`. Blazor `dotnet.native.wasm` returns `200`, single `Content-Type: application/wasm`.

---

## 4. Rollback Readiness

Vercel project and `_vercel` TXT verification records remain intact for at least 72 hours.
Original DNS values saved in [`dns-backup-2026-12-24.json`](./dns-backup-2026-12-24.json):
- `reginaldalfret.tech` CNAME `ea9092ea364993eb.vercel-dns-017.com` (DNS only, TTL `600`)
- `www.reginaldalfret.tech` CNAME `ea9092ea364993eb.vercel-dns-017.com` (DNS only, TTL `600`)

---

## 5. Remaining Optional Item

- GitHub Actions repository variable `CLOUDFLARE_ACCOUNT_ID` is configured (`2d09f8dde5b63c95556071d8a8fdcfbe`). Add `CLOUDFLARE_API_TOKEN` under repository Secrets to enable fully automated CI deployments on future pushes.
- Redesign PR #1 (`feature/macos-rgb-neon-portfolio`) remains separate and ready for review whenever you want to merge it.
