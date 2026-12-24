# Cloudflare Workers Deployment Guide

**Repository:** `reginaldalfret/portfolio-website`  
**Worker Name:** `reginaldalfret-portfolio`  
**Account:** `Reginaldalfret@gmail.com's Account` (`2d09f8dde5b63c95556071d8a8fdcfbe`)  
**`workers.dev` Subdomain:** `truprove-reginaldalfret`  
**Production Domain (DO NOT attach until authorized):** `reginaldalfret.tech` (zone `6223bc855c06533945e0486a5d1a7c1f`)

---

## 1. Prerequisites

1. **Node.js 22+** and **pnpm 9.15.9**
2. **GitHub Actions repository secrets** (not yet configured as of 2026-12-24):
   - `CLOUDFLARE_API_TOKEN` (scoped to `Workers Scripts: Edit`, `Account Settings: Read`, `Workers Routes: Edit`, `Zone: Read` for `reginaldalfret.tech`)
   - `CLOUDFLARE_ACCOUNT_ID` (`2d09f8dde5b63c95556071d8a8fdcfbe`)
3. **Optional build-time env var:**
   - `NEXT_PUBLIC_GA_ID` (if GA4 tracking is desired on the preview/production build)

---

## 2. Local Verification

```bash
pnpm install --frozen-lockfile
pnpm run test:open-source
pnpm run validate:content
pnpm run typecheck
pnpm run build            # Original Next.js 14 build
pnpm run build:vinext     # Cloudflare Workers build via vinext + Vite
pnpm exec cf workers types
pnpm run typecheck        # Verify with generated .cloudflare/types
pnpm run start:vinext -- --port 4173 --strictPort
```

---

## 3. Preview Deployment (`workers.dev`)

Deploy only to `*.workers.dev` during qualification:

```bash
# With CLOUDFLARE_API_TOKEN and CLOUDFLARE_ACCOUNT_ID exported in your shell
pnpm run deploy:vinext
```

Expected preview URL pattern:
```text
https://reginaldalfret-portfolio.truprove-reginaldalfret.workers.dev
```

Do **not** attach `reginaldalfret.tech` or `www.reginaldalfret.tech` until all acceptance checks pass and owner authorization is given.

---

## 4. CI/CD Pipeline

Workflow: [`.github/workflows/cloudflare-vinext-migration.yml`](../../.github/workflows/cloudflare-vinext-migration.yml)

Triggers on pushes to `migration/cloudflare-workers-vinext` and manual `workflow_dispatch`.
- Installs pinned `pnpm@9.15.9` and runs `pnpm install --frozen-lockfile` (without npm's `--no-fund` flag).
- Runs open-source tests, content validation, TypeScript check, original Next.js build, `vinext check`, Worker build, and `cf workers types`.
- Deploys the preview Worker automatically **only** when `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` repository secrets are configured.

Open-source synchronization ([`.github/workflows/sync-open-source.yml`](../../.github/workflows/sync-open-source.yml)) remains completely independent of hosting provider.

---

## 5. Production Cutover & Rollback

See:
- [`DNS-MIGRATION-PLAN.md`](./DNS-MIGRATION-PLAN.md)
- [`ROLLBACK-PLAN.md`](./ROLLBACK-PLAN.md)
