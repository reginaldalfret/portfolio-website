# Rollback Plan: Cloudflare Workers (`vinext`) → Vercel

> **Scope:** Covers reverting either (A) a bad Cloudflare Worker deployment while staying on Cloudflare, or (B) a full traffic rollback back to Vercel (`reginald-portfolio`, `team_8XqJNYywz1iaqRon9EAPQlGt`).
> **Pre-condition:** During the rollback window, do **NOT** delete the Vercel project, its production deployment, or the two `_vercel.reginaldalfret.tech` TXT records.

---

## 1. Decision Matrix

| Symptom | Recommended Action | Est. Recovery Time |
|---|---|---|
| Bad code/asset deploy on Cloudflare Worker (previous Worker version was healthy) | **Option A:** `wrangler rollback` | < 1 minute |
| `vinext` runtime defect, missing rewrite/header, or Worker outage | **Option B:** Full DNS rollback to Vercel | ~1–10 minutes (TTL 10 min) |
| Email (Resend), Clerk, or Tunnel subdomain issue | Check those records were untouched (see `DNS-MIGRATION-PLAN.md`); do **not** revert unrelated records | Immediate diagnosis |

---

## 2. Option A: Roll Back the Cloudflare Worker Version (Fastest)

Use when the previous Cloudflare Worker deployment was healthy and DNS does not need to change:

```bash
# List recent deployed versions of the Worker
npx wrangler versions list --name reginaldalfret-portfolio

# Roll back immediately to the previous stable version
npx wrangler rollback --name reginaldalfret-portfolio
```

Or pin a specific version ID:

```bash
npx wrangler rollback <VERSION_ID> --name reginaldalfret-portfolio
```

Verify immediately against `https://reginaldalfret.tech/` and `/lab` (see Section 5).

---

## 3. Option B: Full DNS Rollback to Vercel

### Authoritative Vercel Restoration Targets

Captured from Cloudflare DNS zone `6223bc855c06533945e0486a5d1a7c1f` on `2026-12-24T13:20:48.447Z`:

| Name | Type | Content / Target | Proxy | TTL |
|---|---|---|---|---|
| `reginaldalfret.tech` | `CNAME` | `ea9092ea364993eb.vercel-dns-017.com` | **DNS only** (grey cloud) | **10 min** (`600` s) |
| `www.reginaldalfret.tech` | `CNAME` | `ea9092ea364993eb.vercel-dns-017.com` | **DNS only** (grey cloud) | **10 min** (`600` s) |

Existing Vercel domain verification records (already present — do not alter):

| Name | Type | Content | Proxy | TTL |
|---|---|---|---|---|
| `_vercel.reginaldalfret.tech` | `TXT` | `"vc-domain-verify=reginaldalfret.tech,136a7298f714fb3d71ae,dc"` | DNS only | 10 min |
| `_vercel.reginaldalfret.tech` | `TXT` | `"vc-domain-verify=www.reginaldalfret.tech,9e7869dbfb2476749da9,dc"` | DNS only | 10 min |

### Step-by-Step Procedure

1. **Detach Workers Custom Domains** from `reginaldalfret-portfolio`:
   - In Cloudflare Dashboard → **Workers & Pages** → `reginaldalfret-portfolio` → **Settings** → **Domains & Routes** → remove `reginaldalfret.tech` and `www.reginaldalfret.tech`.
   - *(Note: If managed via `wrangler.jsonc`, remove the `routes` entries locally afterward so the next deploy does not re-attach them.)*
2. **Recreate the 2 Vercel `CNAME` records** in Cloudflare DNS (zone `reginaldalfret.tech`):
   - `reginaldalfret.tech` → `CNAME` → `ea9092ea364993eb.vercel-dns-017.com` · **DNS only** · TTL **10 min**
   - `www.reginaldalfret.tech` → `CNAME` → `ea9092ea364993eb.vercel-dns-017.com` · **DNS only** · TTL **10 min**
   - **Leave all other 26 records untouched** (Cloudflare Tunnels, Clerk, Resend, DMARC, Google verification, `_vercel` TXTs, `edge` AAAA).
3. **Verify Vercel Domain Binding:**
   - Confirm in Vercel project `reginald-portfolio` that both `reginaldalfret.tech` and `www.reginaldalfret.tech` report **Valid Configuration** with active SSL certificates.
   - If the `_vercel` TXT records were accidentally deleted, recreate them using the exact values above.
4. **Prevent Re-Cutover:**
   - Pause/disable any automated Cloudflare deploy workflow or revert the `routes` configuration on the deployment branch until the root cause is fixed.

---

## 4. Certificate Considerations

- **Cloudflare Workers Custom Domain → Vercel (`DNS only`):**
  - When the two records are restored as **DNS only (grey cloud)**, traffic bypasses Cloudflare's proxy and terminates TLS directly at Vercel.
  - Because the Vercel project and `_vercel` TXT records remain in place during the rollback window, Vercel's existing Let's Encrypt certificate remains valid and serves traffic immediately with no reissue delay.
  - If the rollback occurs *after* Vercel has expired or dropped the domain certificate, Vercel automatically reissues a certificate once the `CNAME` and `_vercel` TXT records resolve (typically 1–5 minutes).
- **Avoid Proxying Vercel CNAMEs During Rollback:** Keep both Vercel CNAMEs **DNS only** so Vercel's ACME HTTP-01 renewal and edge routing behave identically to pre-migration.

---

## 5. Verification Commands

Run these commands after either Option A or Option B (PowerShell or POSIX shell):

### DNS Resolution Check

```bash
# Confirm target resolves as expected:
#   Rollback to Vercel -> ea9092ea364993eb.vercel-dns-017.com
#   Worker Custom Domain -> Cloudflare anycast IPs (no Vercel CNAME)
nslookup reginaldalfret.tech 1.1.1.1
nslookup www.reginaldalfret.tech 1.1.1.1

# Confirm Vercel TXT verification records are intact
nslookup -type=TXT _vercel.reginaldalfret.tech 1.1.1.1
```

### HTTP, TLS & Header Verification

```bash
# Check response server/headers (Vercel returns Server: Vercel / x-vercel-id;
# Cloudflare Worker returns Server: cloudflare / cf-ray)
curl.exe -sI https://reginaldalfret.tech/
curl.exe -sI https://www.reginaldalfret.tech/
curl.exe -sI https://reginaldalfret.tech/lab
curl.exe -sI https://reginaldalfret.tech/sitemap

# Confirm WASM MIME types
curl.exe -sI https://reginaldalfret.tech/stacks/leptos/portfolio-leptos_bg.wasm
curl.exe -sI https://reginaldalfret.tech/stacks/blazor/_framework/dotnet.native.wasm
```

*(Note: replace the `.wasm` filename with an actual deployed filename from `public/stacks/leptos/` or `public/stacks/blazor/` if renamed.)*

### Untouched Sibling Services Spot-Check

```bash
# Clerk (must remain DNS only -> frontend-api.clerk.services)
nslookup -type=CNAME clerk.truprove.reginaldalfret.tech 1.1.1.1

# Resend MX (must remain receive-apne1.forge.rmta.net, priority 10)
nslookup -type=MX mail.reginaldalfret.tech 1.1.1.1

# Representative tunnel app
curl.exe -sI https://truprove.reginaldalfret.tech/
```

---

## 6. Post-Rollback Follow-Up

1. Record the exact failure mode, HTTP status/headers, and Cloudflare Worker version ID or logs.
2. Reproduce and fix the issue on the `migration/cloudflare-workers-vinext` branch, verifying against `*.workers.dev` before scheduling another cutover.
3. Only decommission the Vercel project **after** a clean 7-day post-cutover soak period on Cloudflare Workers.
