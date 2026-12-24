# Performance Comparison: Local `workerd` Worker vs Vercel Production

**Measured:** `2026-12-24T13:28:48Z` via Playwright (`scripts/qualify-cloudflare.mjs`, Desktop `1440×900`)  
**Worker Target:** `http://localhost:4173` (local `workerd` via `vite preview`, **uncompressed**)  
**Vercel Baseline:** `https://reginaldalfret.tech` (live production edge, **compressed**)

> **Methodology Note:** Because `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` repository secrets are not yet configured, this baseline compares the **local `workerd` runtime** against **live Vercel production**. Raw transfer sizes are larger locally because `vite preview` does not apply edge Brotli/Gzip compression. Do **not** treat localhost TTFB as edge latency — re-run `WORKER_URL=https://<preview>.workers.dev node scripts/qualify-cloudflare.mjs` after the first remote `workers.dev` preview deploy for an apples-to-apples edge comparison.

---

## 1. App Router Route Measurements (1440×900)

| Route | Worker Status | Worker TTFB | Worker DCL | Worker Load | Worker Transfer (uncompressed) | Vercel Status | Vercel TTFB | Vercel DCL | Vercel Load | Vercel FCP | Vercel Transfer (compressed) |
| --- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| `/` | 200 | 87 ms | 175 ms | 520 ms | 170,638 B | 200 | 47 ms | 767 ms | 767 ms | 772 ms | 33,792 B |
| `/about` | 200 | 13 ms | 56 ms | 143 ms | 90,167 B | 200 | 50 ms | 369 ms | 455 ms | 472 ms | 15,459 B |
| `/lab` | 200 | 17 ms | 289 ms | 328 ms | 84,437 B | 200 | 64 ms | 436 ms | 521 ms | 492 ms | 10,324 B |
| `/projects/301-super-ai-agents` | 200 | 13 ms | 51 ms | 125 ms | 71,552 B | 200 | 52 ms | 329 ms | 411 ms | 376 ms | 12,647 B |
| `/projects/ai-crop-recommendation` | 200 | 16 ms | 79 ms | 94 ms | 69,975 B | 200 | 50 ms | 315 ms | 377 ms | 356 ms | 12,659 B |
| `/projects/tor-unveil` | 200 | 11 ms | 75 ms | 99 ms | 69,856 B | 200 | 48 ms | 327 ms | 385 ms | 368 ms | 12,584 B |

Raw machine-readable output: [`playwright-qualification-results.json`](./playwright-qualification-results.json).

---

## 2. Next.js 14 Production Build Bundle Impact (GA4 Replacement)

Replacing `@next/third-parties/google` with [`components/layout/GoogleAnalytics.tsx`](../../components/layout/GoogleAnalytics.tsx) reduced First Load JS on `/about` and `/projects/*`:

- Before: `104 kB` First Load JS
- After: `98.6 kB` First Load JS (**−5.4 kB**)

---

## 3. Caching & Delivery Recommendations

- Enable edge Brotli/Gzip (automatic on Cloudflare Workers custom domains and `workers.dev`).
- Keep `Cache-Control: public, max-age=31536000, immutable` on `/stacks/leptos/*.wasm` (already active via `next.config.mjs` and `public/_headers`).
- Consider `--cdn-cache=static-assets` or `--cdn-cache=workers-cache` in a future iteration after confirming remote `workers.dev` behavior.
- Re-run `scripts/qualify-cloudflare.mjs` against the deployed `*.workers.dev` URL before production DNS cutover to capture real edge TTFB, FCP, and compressed transfer sizes.
