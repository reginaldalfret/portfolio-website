# DNS Migration Plan: `reginaldalfret.tech` (Vercel → Cloudflare Workers / vinext)

> **Status:** Read-only planning artifact. No DNS records, nameservers, Vercel resources, or Cloudflare zone settings have been modified.
> **Snapshot Source:** Cloudflare MCP `dns_records` for zone `reginaldalfret.tech` (`6223bc855c06533945e0486a5d1a7c1f`), read at `2026-12-24T13:20:48.447Z`.
> **Authenticated Account:** `reginaldalfret@gmail.com` (`user:86c432bb03f5c3e28111a6456b7e7209`).

---

## 1. Key Finding: No Nameserver Change Required

`reginaldalfret.tech` is **already hosted on Cloudflare DNS** (28 total records: `CNAME` 21, `TXT` 5, `AAAA` 1, `MX` 1; 13 proxied).

- **Do NOT change nameservers** at the domain registrar.
- **Do NOT recreate or bulk-import** DNS records.
- Only **2 hostnames** (`reginaldalfret.tech` and `www.reginaldalfret.tech`) are cutover targets. The remaining **26 records** must remain completely untouched.

---

## 2. Complete 28-Record Inventory & Classification

### Summary by Classification

| Classification | Count | Action During Cutover |
|---|---|---|
| **Cutover Target (Vercel → Workers Custom Domain)** | 2 | Replace with Cloudflare Workers Custom Domains |
| **Verification Record (Retain for Rollback)** | 2 | Keep untouched until cutover is validated and rollback window closes |
| **Keep Untouched — Cloudflare Tunnel (`*.cfargotunnel.com`)** | 12 | Do NOT modify |
| **Keep Untouched — Clerk Auth (`*.clerk.services`)** | 5 | Do NOT modify |
| **Keep Untouched — Resend Email (`*.rmta.net` / DKIM)** | 4 | Do NOT modify |
| **Keep Untouched — Email Policy (`_dmarc`)** | 1 | Do NOT modify |
| **Keep Untouched — Search Verification (Google)** | 1 | Do NOT modify |
| **Keep Untouched — Edge Placeholder (`AAAA 100::`)** | 1 | Do NOT modify |
| **Total** | **28** | |

### Full Record Table

| # | Name | Type | Target / Content | Proxy | TTL | Classification |
|---|---|---|---|---|---|---|
| 1 | `reginaldalfret.tech` | `CNAME` | `ea9092ea364993eb.vercel-dns-017.com` | DNS only | 10 min | **CUTOVER TARGET** (apex → Worker Custom Domain) |
| 2 | `www.reginaldalfret.tech` | `CNAME` | `ea9092ea364993eb.vercel-dns-017.com` | DNS only | 10 min | **CUTOVER TARGET** (`www` → Worker Custom Domain) |
| 3 | `_vercel.reginaldalfret.tech` | `TXT` | `"vc-domain-verify=reginaldalfret.tech,136a7298f714fb3d71ae,dc"` | DNS only | 10 min | **VERIFICATION — KEEP** (enables fast Vercel rollback) |
| 4 | `_vercel.reginaldalfret.tech` | `TXT` | `"vc-domain-verify=www.reginaldalfret.tech,9e7869dbfb2476749da9,dc"` | DNS only | 10 min | **VERIFICATION — KEEP** (enables fast Vercel rollback) |
| 5 | `100-ai-agents.reginaldalfret.tech` | `CNAME` | `cb2f6a88-1d52-475e-83ae-e0ff2095baa7.cfargotunnel.com` | Proxied | Auto | **KEEP UNTOUCHED** (Cloudflare Tunnel) |
| 6 | `approvalflow.reginaldalfret.tech` | `CNAME` | `68ed2dc1-dd09-45ee-b538-21d694e3b5a5.cfargotunnel.com` | Proxied | Auto | **KEEP UNTOUCHED** (Cloudflare Tunnel) |
| 7 | `frauddetection.reginaldalfret.tech` | `CNAME` | `68ed2dc1-dd09-45ee-b538-21d694e3b5a5.cfargotunnel.com` | Proxied | Auto | **KEEP UNTOUCHED** (Cloudflare Tunnel) |
| 8 | `pricelist.reginaldalfret.tech` | `CNAME` | `68ed2dc1-dd09-45ee-b538-21d694e3b5a5.cfargotunnel.com` | Proxied | Auto | **KEEP UNTOUCHED** (Cloudflare Tunnel) |
| 9 | `smartauto.reginaldalfret.tech` | `CNAME` | `68ed2dc1-dd09-45ee-b538-21d694e3b5a5.cfargotunnel.com` | Proxied | Auto | **KEEP UNTOUCHED** (Cloudflare Tunnel) |
| 10 | `smartauto.reginald.tech.reginaldalfret.tech` | `CNAME` | `68ed2dc1-dd09-45ee-b538-21d694e3b5a5.cfargotunnel.com` | Proxied | Auto | **KEEP UNTOUCHED** (Cloudflare Tunnel) |
| 11 | `staging-truprove.reginaldalfret.tech` | `CNAME` | `756479ab-e9a1-444a-a7b2-8d2f78cde938.cfargotunnel.com` | Proxied | Auto | **KEEP UNTOUCHED** (Cloudflare Tunnel) |
| 12 | `staging.truprove.reginaldalfret.tech` | `CNAME` | `68ed2dc1-dd09-45ee-b538-21d694e3b5a5.cfargotunnel.com` | Proxied | Auto | **KEEP UNTOUCHED** (Cloudflare Tunnel) |
| 13 | `superai.reginaldalfret.tech` | `CNAME` | `68ed2dc1-dd09-45ee-b538-21d694e3b5a5.cfargotunnel.com` | Proxied | Auto | **KEEP UNTOUCHED** (Cloudflare Tunnel) |
| 14 | `trademoniter.reginaldalfret.tech` | `CNAME` | `68ed2dc1-dd09-45ee-b538-21d694e3b5a5.cfargotunnel.com` | Proxied | Auto | **KEEP UNTOUCHED** (Cloudflare Tunnel) |
| 15 | `truprove.reginaldalfret.tech` | `CNAME` | `756479ab-e9a1-444a-a7b2-8d2f78cde938.cfargotunnel.com` | Proxied | Auto | **KEEP UNTOUCHED** (Cloudflare Tunnel) |
| 16 | `verifyai.reginaldalfret.tech` | `CNAME` | `68ed2dc1-dd09-45ee-b538-21d694e3b5a5.cfargotunnel.com` | Proxied | Auto | **KEEP UNTOUCHED** (Cloudflare Tunnel) |
| 17 | `accounts.truprove.reginaldalfret.tech` | `CNAME` | `accounts.clerk.services` | DNS only | Auto | **KEEP UNTOUCHED** (Clerk Auth) |
| 18 | `clerk.truprove.reginaldalfret.tech` | `CNAME` | `frontend-api.clerk.services` | DNS only | Auto | **KEEP UNTOUCHED** (Clerk Auth) |
| 19 | `clk._domainkey.truprove.reginaldalfret.tech` | `CNAME` | `dkim1.81w0mxfqxsvj.clerk.services` | DNS only | Auto | **KEEP UNTOUCHED** (Clerk DKIM) |
| 20 | `clk2._domainkey.truprove.reginaldalfret.tech` | `CNAME` | `dkim2.81w0mxfqxsvj.clerk.services` | DNS only | Auto | **KEEP UNTOUCHED** (Clerk DKIM) |
| 21 | `clkmail.truprove.reginaldalfret.tech` | `CNAME` | `mail.81w0mxfqxsvj.clerk.services` | DNS only | Auto | **KEEP UNTOUCHED** (Clerk Mail) |
| 22 | `rsend.mail.reginaldalfret.tech` | `CNAME` | `rsend-apne1.forge.rmta.net` | DNS only | 1 h | **KEEP UNTOUCHED** (Resend Email) |
| 23 | `send.mail.reginaldalfret.tech` | `CNAME` | `send.forge.rmta.net` | DNS only | 1 h | **KEEP UNTOUCHED** (Resend Email) |
| 24 | `mail.reginaldalfret.tech` | `MX` | `receive-apne1.forge.rmta.net` (priority `10`) | DNS only | Auto | **KEEP UNTOUCHED** (Resend Inbound MX) |
| 25 | `resend._domainkey.mail.reginaldalfret.tech` | `TXT` | `"p=MIGfMA0GCSqGSIb3DQEBAQUAA4GNADCBiQKBgQC7sgM6vAUO67BCEw2NJIeaecMDjYvQWK4BAFT4X8POi+p31LszbZ7jcZiujNTEAuSmOBeYXkODs3AAm3wJhUAHhS0Qr7YJ4qynOsR3YLlJQRFHaH7fhp3LcjzXo6+gEJCHsctBHRwHudTVBPSLQBg4HBkNcthO22gVTbO0YK3d5QIDAQAB"` | DNS only | 1 h | **KEEP UNTOUCHED** (Resend DKIM) |
| 26 | `_dmarc.truprove.reginaldalfret.tech` | `TXT` | `"v=DMARC1; p=none;"` | DNS only | Auto | **KEEP UNTOUCHED** (DMARC policy) |
| 27 | `reginaldalfret.tech` | `TXT` | `"google-site-verification=CTL2-tKqcf_j-H2ZbfTVRzZKKi3KZRrPYbNS31S4jpc"` | DNS only | 1 h | **KEEP UNTOUCHED** (Google Search Console) |
| 28 | `edge.reginaldalfret.tech` | `AAAA` | `100::` | Proxied | Auto | **KEEP UNTOUCHED** (Existing edge placeholder — do not repurpose) |

---

## 3. Critical Services That MUST Remain Untouched

- **Resend Email (`mail.reginaldalfret.tech`, `send.mail.*`, `rsend.mail.*`, `resend._domainkey.mail.*`)**: Any edit breaks outbound/inbound email delivery and DKIM verification.
- **Clerk Auth (`*.truprove.reginaldalfret.tech`, `clk*._domainkey.truprove.*`, `clkmail.truprove.*`)**: Any edit or proxying (`DNS only` is required by Clerk) breaks `truprove` authentication and Clerk email verification.
- **Cloudflare Tunnels (12 `*.cfargotunnel.com` CNAMEs)**: Serve separate production and staging apps (`truprove`, `staging-truprove`, `100-ai-agents`, `approvalflow`, `frauddetection`, `pricelist`, `smartauto`, `superai`, `trademoniter`, `verifyai`, etc.).
- **Google Search Console TXT (`reginaldalfret.tech`)** and **DMARC TXT (`_dmarc.truprove.reginaldalfret.tech`)**.
- **Vercel Ownership TXTs (`_vercel.reginaldalfret.tech`)**: Keep during migration and rollback window so Vercel retains domain verification if rollback is needed.

---

## 4. Safe Zero-Downtime Cutover Plan (Workers Custom Domains)

Use **Cloudflare Workers Custom Domains** rather than manual CNAME edits or wildcard Workers Routes. Custom Domains attach directly to the Worker `reginaldalfret-portfolio`, automatically provision/manage TLS edge certificates, and avoid touching any sibling subdomains.

> **Important:** Do NOT use wildcard route `*reginaldalfret.tech/*` — that would intercept the 12 Cloudflare Tunnel subdomains and other services.

### Phase 1 — Deploy & Validate on `*.workers.dev` (Zero DNS Impact)

1. Build and deploy the `vinext` Worker (`reginaldalfret-portfolio`) to its default `*.workers.dev` URL with `NEXT_PUBLIC_GA_ID` configured (see `ENVIRONMENT-VARIABLES.md`).
2. Verify all routes and headers on the `*.workers.dev` URL:
   - `/` (Portfolio)
   - `/lab` (Engineering Lab)
   - `/about`
   - `/sitemap` → permanent redirect to `/sitemap.xml`
   - `/stacks/<stack>` and `/stacks/<stack>/` (all 11 stack previews)
   - `/stacks/leptos/*.wasm` → `Content-Type: application/wasm` and `Cache-Control: public, max-age=31536000, immutable`
   - `/stacks/blazor/*.wasm` → `Content-Type: application/wasm`
   - `/portfolio-leptos-*` and `/static/portfolio/*` rewrites (as defined in `next.config.mjs`)
3. Confirm Vercel production (`reginaldalfret.tech` and `www.reginaldalfret.tech`) continues serving traffic normally.

### Phase 2 — Pre-Cutover Backup & Readiness

1. Keep the exact rollback values recorded above (`ea9092ea364993eb.vercel-dns-017.com`, DNS only, TTL 10 min) for both apex and `www`.
2. Ensure `_vercel.reginaldalfret.tech` TXT records remain untouched.
3. Because current TTL is already **10 minutes (600 s)**, DNS propagation for both cutover and rollback will be fast.

### Phase 3 — Attach Workers Custom Domains (Cutover Window)

1. In the Cloudflare Worker (`reginaldalfret-portfolio`) settings — or via `wrangler.jsonc` `routes` with `custom_domain: true`:
   ```jsonc
   "routes": [
     { "pattern": "reginaldalfret.tech", "custom_domain": true },
     { "pattern": "www.reginaldalfret.tech", "custom_domain": true }
   ]
   ```
   - Note: Because `reginaldalfret.tech` and `www.reginaldalfret.tech` currently have existing **DNS-only `CNAME` records** pointing to `ea9092ea364993eb.vercel-dns-017.com`, Cloudflare requires removing or overriding those exact 2 `CNAME` records when attaching Custom Domains.
   - **Recommended sequence:**
     1. Cut over `www.reginaldalfret.tech` first (remove its Vercel CNAME and attach `www.reginaldalfret.tech` as a Worker Custom Domain).
     2. Confirm HTTPS certificate issuance and HTTP 200 responses on `https://www.reginaldalfret.tech/`.
     3. Cut over apex `reginaldalfret.tech` (remove its Vercel CNAME and attach `reginaldalfret.tech` as a Worker Custom Domain).
     4. Confirm HTTPS certificate issuance and HTTP 200 responses on `https://reginaldalfret.tech/`.
2. Do **NOT** delete the Vercel project or its domain bindings immediately. Keep them warm during a **7-day rollback window**.

### Phase 4 — Post-Cutover Verification

1. Verify `reginaldalfret.tech` and `www.reginaldalfret.tech` serve the Cloudflare Worker (check `Server: cloudflare` and `CF-Ray` response headers).
2. Verify all routes (`/`, `/lab`, `/about`, `/sitemap` → `/sitemap.xml`, `/stacks/*`) and WASM `Content-Type` headers.
3. Spot-check untouched sibling services:
   - Clerk DNS records still `DNS only` (`dig CNAME clerk.truprove.reginaldalfret.tech`)
   - Resend MX/DKIM/CNAME records unchanged
   - Representative tunnel subdomains (e.g., `truprove.reginaldalfret.tech`) still return expected responses.
4. Keep `_vercel.reginaldalfret.tech` TXT records until after the rollback window closes.

---

## 5. Minimum Required Cloudflare API Token Permissions

For CI/CD or CLI deployments and Custom Domain cutover, create a **scoped API token** (never use a Global API Key) scoped specifically to account `reginaldalfret@gmail.com` and zone `reginaldalfret.tech`:

| Scope | Permission | Access | Purpose |
|---|---|---|---|
| **Account** | `Workers Scripts` | **Edit** | Deploy, update, and roll back `reginaldalfret-portfolio` Worker |
| **Account** | `Account Settings` | **Read** | Account discovery for `wrangler` |
| **Zone** (`reginaldalfret.tech`) | `Workers Routes` | **Edit** | Attach/manage Workers Routes & Custom Domains for `reginaldalfret.tech` and `www.reginaldalfret.tech` |
| **Zone** (`reginaldalfret.tech`) | `DNS` | **Edit** *(cutover/rollback only)* | Remove/restore only the 2 Vercel CNAME records during cutover or rollback |
| **Zone** (`reginaldalfret.tech`) | `Zone` | **Read** | Resolve zone ID for `reginaldalfret.tech` |

> **Least-privilege tip:** For routine post-cutover CI/CD deploys, remove `Zone: DNS: Edit` and keep only `Workers Scripts: Edit`, `Account Settings: Read`, and `Workers Routes: Edit` / `Zone: Read` if needed.

---

## 6. Security & TLS Notes

- **SSL/TLS Mode:** Workers Custom Domains terminate TLS directly at the Cloudflare edge; no origin server certificate is required for the portfolio Worker. Confirm that any zone-level SSL/TLS changes do not break `*.cfargotunnel.com` or `DNS only` Clerk/Resend records.
- **Headers Parity:** Cloudflare Workers does **not** read `vercel.json`. The WebAssembly `Content-Type` and `Cache-Control` headers from `vercel.json` have already been mirrored in `next.config.mjs` `headers()`. Verify they are emitted by the `vinext` Worker response before cutting over DNS.
- **WAF / Bot Protection:** Do not enable aggressive challenges on `/stacks/leptos/*.wasm` or `/stacks/blazor/*.wasm`, or on `/sitemap.xml` and `robots.txt`.
