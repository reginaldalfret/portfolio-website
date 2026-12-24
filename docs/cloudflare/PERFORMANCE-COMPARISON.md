# Performance Comparison: Remote Cloudflare Workers (`workers.dev`) vs Vercel Production

**Measured:** `2026-12-24T13:47:12.775Z` via Playwright (`scripts/qualify-cloudflare.mjs`, Desktop `1440×900`)  
**Cloudflare Worker Preview:** `https://reginaldalfret-portfolio.truprove-reginaldalfret.workers.dev` (Version ID: `8f2c3509-41ea-46bc-9ea9-1aac9202c2b4`, Worker Startup Time: `39 ms`, `--cdn-cache=none`)  
**Vercel Production Baseline:** `https://reginaldalfret.tech` (static edge-cached)

Raw machine-readable data: [`playwright-qualification-results.json`](./playwright-qualification-results.json).

---

## 1. Remote Edge Comparison (1440×900)

| Route | Worker Status | Worker TTFB | Worker DCL | Worker FCP | Worker Transfer | Vercel Status | Vercel TTFB | Vercel DCL | Vercel FCP | Vercel Transfer |
| --- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| `/` | 200 | 198 ms | 987 ms | 1972 ms | 35,283 B | 200 | 45 ms | 572 ms | 608 ms | 33,792 B |
| `/about` | 200 | 226 ms | 405 ms | 532 ms | 16,505 B | 200 | 70 ms | 133 ms | 224 ms | 15,459 B |
| `/lab` | 200 | 115 ms | 239 ms | 356 ms | 11,176 B | 200 | 44 ms | 120 ms | 180 ms | 10,324 B |
| `/projects/301-super-ai-agents` | 200 | 132 ms | 269 ms | 308 ms | 13,744 B | 200 | 64 ms | 365 ms | 404 ms | 12,647 B |
| `/projects/ai-crop-recommendation` | 200 | 768 ms | 883 ms | 916 ms | 13,741 B | 200 | 65 ms | 130 ms | 168 ms | 12,659 B |
| `/projects/tor-unveil` | 200 | 97 ms | 235 ms | 260 ms | 13,662 B | 200 | 44 ms | 145 ms | 208 ms | 12,584 B |

---

## 2. Key Takeaways

1. **Transfer sizes match within ~1–1.5 KB** on every route (edge compression active on both platforms).
2. **TTFB difference is expected:** The Worker preview was initialized with `--cdn-cache=none` for correctness-first qualification, so every HTML request invokes SSR in `workerd` (`97–226 ms`, with one `768 ms` outlier on `/projects/ai-crop-recommendation`), whereas Vercel serves prerendered static HTML from cache (`44–70 ms`).
3. **Optimization opportunity before/after cutover:** Enabling `--cdn-cache=static-assets` or `--cdn-cache=workers-cache` in a follow-up step will eliminate per-request SSR latency on static portfolio routes and bring Worker TTFB in line with Vercel.
4. **Bundle & Startup:** Total Worker upload is `1479.49 KiB / gzip: 435.54 KiB` (122 ES modules) with `39 ms` startup time.
5. **Next.js 14 baseline improvement:** Replacing `@next/third-parties/google` with `components/layout/GoogleAnalytics.tsx` also reduced Next.js First Load JS on `/about` and `/projects/*` from `104 kB` to `98.6 kB` (`−5.4 kB`).
