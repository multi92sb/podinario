# Technical decisions — domain, DNS, hosting and stack

**Date:** 10 Nov 2026  
**Data:** [`data/dns.json`](data/dns.json) (Cloudflare DoH, 10 Nov 2026)  
**Status:** decisions marked *proposed* need owner confirmation; *blocked* needs access

---

## 1. Current domain and DNS

| Item | Current value |
|---|---|
| Domain | `podinario.rs` |
| Registrar/DNS | cPanel shared hosting — `ns5.hosting022.com`, `ns6.hosting022.com` |
| Apex A | `82.214.95.141` |
| `www` | CNAME → `podinario.rs` (serves 200, no redirect) |
| MX | `0 podinario.rs` (mail on the same shared server) |
| SPF | `v=spf1 +a +mx +ip4:82.214.95.141 include:relay.mailbaby.net ~all` |
| DMARC | **none** |
| CAA | **none** |
| HTTP → HTTPS | **no redirect** (HTTP serves 200) |
| Hosting | WordPress 7.1.4, Astra, Elementor + Pro, WPForms, WP Hotel Booking, HD Quiz, Site Kit, GTM |

**Consequences:**

1. CloudFront cannot be attached at the apex with a plain CNAME; we need ALIAS /
   CNAME flattening or a canonical-host change.
2. The mail server is the same host as the website. Any DNS migration must copy
   MX/SPF/DKIM/autodiscover records before changing nameservers, or email breaks.
3. Two hostnames serve the site (`www` and apex) and both respond on HTTP; SEO
   signals are split even though canonicals point to the apex.

---

## 2. DNS recommendation for CloudFront

| Option | How it works | Cost | Verdict |
|---|---|---|---|
| **Route53** | Move zone; ALIAS A/AAAA apex → CloudFront; ACM DNS validation in the same zone | ~$0.50/zone/month + tiny query cost | **Recommended** — simplest AWS-native setup, clean ACM validation |
| **Cloudflare** | Move zone; CNAME flattening at apex; keep proxy off ("DNS only") or on | free | Good alternative if avoiding Route53 fees; must disable proxy or accept double CDN |
| Keep cPanel DNS | `www` CNAME → CloudFront, apex redirect → `www` | $0 | **Not recommended** — changes canonical host, loses apex history; no ALIAS |
| CloudFront + external flattening service | Third-party apex flattening | varies | Fragile, extra dependency |

**Proposed:** move the zone to **Route53** (or Cloudflare if preferred), then:

```text
A/ALIAS  podinario.rs      -> CloudFront distribution
CNAME    www               -> podinario.rs (or CloudFront), then 301 www -> apex
MX/TXT   copied unchanged  -> keep email on cPanel
TXT      _dmarc            -> v=DMARC1; p=none; rua=mailto:...
CAA      0 issue "amazon.com" (and any other CA in use)
```

Do **not** delete the old A record until the new stack is verified. Lower TTL to
300 s 24–48 h before cutover.

---

## 3. Email coexistence

- Keep the existing mailbox and MX on cPanel; do not move mail as part of this
  project.
- Verify `podinario.rs` in SES (Easy DKIM) for transactional booking emails.
- Use `rezervacije@podinario.rs` as the From address; replies go to the existing
  mailbox. A physical mailbox for that address is not required for SES sending.
- Before switching nameservers, export the full zone and copy every mail-related
  record (MX, SPF, DKIM selectors, autodiscover/autoconfig, verification TXT).
- Add DMARC in monitor mode (`p=none`) and review reports before enforcing.

---

## 4. Application stack

| Layer | Decision | Rationale |
|---|---|---|
| Public frontend | **Astro + TypeScript + Tailwind** | Static HTML for SEO, content collections, islands for interactivity |
| Interactive UI | React islands (search, calendar, gallery, map filters) | Reuse existing React experience; keep JS small |
| Content | MDX/JSON in Git (news, routes, POIs, attractions) | Versioned, fast, no CMS dependency; owner editing can be added later |
| i18n | Serbian at `/`, English at `/en/`, `hreflang` both ways | Tourism audience; real translations |
| API | Serverless Framework + TypeScript + Zod | Same patterns as NailsAv; proven in this environment |
| Database | DynamoDB single table (units, rates, blocks, bookings, audit, users) | Low volume, pay-per-request, no server to maintain |
| Email | SES | Already proven on NailsAv; cheap |
| Media | S3 private + CloudFront `/media/*` with OAC | Cacheable, no presigned URLs, cheaper than S3 direct |
| CDN/edge | CloudFront + ACM (us-east-1) | HTTPS, caching, `/api/*` proxy, same-origin cookies |
| Admin | Protected SPA under `/admin` (React) | Reuse Studio-style patterns |
| Payments | **None in v1** | Request-to-book; add local PSP later |
| Analytics | GA4 via existing GTM or Plausible, with consent | Baseline continuity; privacy choice later |
| Monitoring | CloudWatch alarms + uptime check + AWS Budget ($10) | Catch failures and cost drift |

Rationale for **not** using a React SPA for the public site: Lighthouse already
shows the cost of a heavy JS front end (LCP 9.3 s). A static build removes that risk
and is the single biggest SEO win available.

---

## 5. Booking model

- **Request-to-book in v1.** Guest submits dates and contact details; owner
  confirms in admin; no online payment.
- Statuses: `PENDING`, `CONFIRMED`, `CANCELLED`, `COMPLETED`, `NO_SHOW`.
- Double-booking guard: overlap check inside a transaction on confirm; manual
  blocks for owner stays/maintenance.
- **iCal import/export** per unit for Booking.com and Airbnb, synced by a scheduled
  Lambda every 15–30 minutes.
- **Owner-controlled availability:** every unit has its own calendar; the owner can
  close any unit for any date range (owner stay, maintenance, offline). Closures
  block requests exactly like confirmed bookings.
- Prices: per unit, per season (fixed for now), minimum stay, cleaning fee, tourist
  tax; explicit rules in the data model, not in prose.
- Cancellation policy and check-in/out are shown before submission and repeated in
  the confirmation email.

Deferred: card payments/deposits, promo codes, gift vouchers, dynamic pricing,
multi-property support.

---

## 6. Migration policy

1. **Never shut the old site down** until the new one serves every old URL.
2. Take a full backup (files + database + XML export) and keep it for 6+ months.
3. Build the complete 301 map (see plan §6) and test it automatically.
4. Keep old `/images/*` URLs alive (serve the same files or redirect).
5. Keep the WordPress instance available on a staging hostname during cutover; it
   is the rollback path.
6. Keep the Google Search Console property and verify the new site.
7. Monitor GSC coverage and 404s daily for the first two weeks.

Canonical host after cutover: **`https://podinario.rs`** (no `www`, no HTTP).
`www` and HTTP return 301 to the apex; HSTS enabled after verification.

---

## 7. Security and operations

- Force HTTPS and one canonical host at the edge; HSTS after a short validation
  period.
- Add CAA and DMARC; keep SPF valid; no open redirects.
- Cookies: `HttpOnly`, `Secure`, `SameSite=Lax`; same-origin API through CloudFront
  avoids third-party-cookie issues.
- Booking API: Zod validation, rate limiting, audit events, no PII in logs.
- Admin: role check on every request, session expiry, optional TOTP later.
- Backups: DynamoDB PITR; Git history for content; S3 versioning for media.
- Least-privilege IAM per Lambda; secrets in SSM/Secrets Manager, not the repo.
- AWS Budget alert at $5 and $10; CloudWatch alarms for 5xx/Lambda errors.

---

## 8. Cost expectation

| Item | Monthly |
|---|---:|
| Route53 zone (if used) | $0.50 |
| CloudFront (low volume, 1 TB free tier) | $0–2 |
| S3 (site + photos) | < $1 |
| Lambda + API Gateway + DynamoDB | $0–2 |
| SES | < $0.10 |
| **Total** | **≈ $1–5** |

The domain, photos and content work are the real costs; infrastructure is not the
constraint at this scale.

---

## 9. Decision log

| ID | Decision | Status | Owner | Notes |
|---|---|---|---|---|
| D1 | Keep `podinario.rs` as the domain; replace the site | Proposed | Milos | Recommended; avoids losing history |
| D2 | Move DNS to Route53 (Cloudflare as fallback) | Proposed | Milos | Needs registrar access; preserve MX/SPF/DKIM |
| D3 | Canonical host = apex, no `www`, HTTPS only | Proposed | Milos | 301 + HSTS |
| D4 | Astro static frontend + React islands | Proposed | Milos | SEO-first |
| D5 | New serverless stack, separate from NailsAv | Proposed | Milos | Same patterns, separate repo/table |
| D6 | Request-to-book, no payments in v1 | Proposed | Owner | Payments later |
| D7 | iCal sync with Booking/Airbnb | Proposed | Milos | Needs feed URLs |
| D8 | Content in MDX, owner editing later | Proposed | Milos | Git-based CMS is the fallback |
| D9 | SR + EN only for launch | Proposed | Milos | Add DE/RU only with data |
| D10 | Keep WordPress backup and staging during cutover | Decided | Milos | Rollback path |
| D11 | Google Business Profile first, not "SEO only" | Decided | Owner | Local pack depends on it |
| D12 | Search Console/GA baseline before cutover | Blocked | Owner | Site Kit already installed |

---

## 10. Immediate next actions

1. Confirm D1–D3 and provide registrar/DNS access.
2. Export the full DNS zone before any nameserver change.
3. Provide Search Console and GA4 access (Site Kit is already connected).
4. Confirm unit data and prices (see `06-unit-data-template.md`).
5. Approve the photo plan and shoot list.
