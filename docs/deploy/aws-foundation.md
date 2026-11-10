# AWS foundation — deployment plan (not executed yet)

**Milestone:** M1 / POD-12, POD-13  
**Status:** blocked on AWS account and DNS access  
**Related:** [technical decisions](../discovery/04-technical-decisions.md)

This document is the runbook for putting the Astro build on AWS. It is written so
it can be executed in one sitting once access is available. Do not change the live
WordPress site until the new stack is verified on a staging hostname.

---

## 1. Target resources

| Resource | Name | Purpose |
|---|---|---|
| S3 bucket | `podinario-frontend-prod` | Static build output, private |
| S3 bucket | `podinario-media-prod` | Photos, later video; private |
| CloudFront | `podinario-prod` | HTTPS, caching, SPA fallback, `/media/*` |
| ACM certificate | `podinario.rs` + `www` | us-east-1, DNS validation |
| Route53 zone (or Cloudflare) | `podinario.rs` | ALIAS/flattening at apex |
| SES | domain identity | Booking emails (M3) |
| Budget | `Podinario monthly` | $10 with $5/$10 alerts |
| GitHub OIDC role | `podinario-deploy` | CI deploy without long-lived keys |

**Staging first:** `staging.podinario.rs` → separate distribution and bucket. It is
`noindex` and never linked publicly.

---

## 2. Prerequisites

- [ ] AWS account access with permission to create S3, CloudFront, ACM, Route53,
      IAM, Budgets.
- [ ] Registrar access or authorisation to change nameservers.
- [ ] Export of the current DNS zone (MX, SPF, DKIM, autodiscover, verification TXT).
- [ ] Decision: Route53 (recommended) or Cloudflare.
- [ ] Domain email addresses to preserve.
- [ ] GitHub repository admin access for OIDC secrets.

---

## 3. Steps

### 3.1 Buckets

```bash
aws s3 mb s3://podinario-frontend-prod --region eu-west-1
aws s3 mb s3://podinario-media-prod --region eu-west-1
aws s3api put-public-access-block --bucket podinario-frontend-prod \
  --public-access-block-configuration BlockPublicAcls=true,IgnorePublicAcls=true,BlockPublicPolicy=true,RestrictPublicBuckets=true
```

- Enable versioning on media, not necessarily on the frontend bucket.
- Add lifecycle rules for old build artifacts if desired.
- Upload the build with long cache for `/_astro/*` and short cache for HTML.

### 3.2 ACM certificate

Request in **us-east-1** (CloudFront requirement) for `podinario.rs` and
`www.podinario.rs`. Validate with DNS records in the hosted zone. Wait for
`ISSUED` before creating the distribution.

### 3.3 CloudFront

- Origin: S3 frontend bucket via Origin Access Control (OAC).
- Default behavior: cached, compress, redirect HTTP→HTTPS, TLS 1.2+.
- Custom error responses: 403/404 → `/404.html` with 404 status.
- Add `/media/*` behavior later, origin = media bucket via OAC, long cache.
- Add `/api/*` behavior in M3 (API Gateway origin, caching disabled, cookies
  forwarded).
- Enable HSTS after verifying HTTPS on staging and production.
- Function/edge redirect: `www` → apex, and later the old WordPress 301 map.

### 3.4 DNS

For Route53:

```text
podinario.rs   A/AAAA ALIAS → CloudFront
www            CNAME/ALIAS → CloudFront (then redirect to apex)
MX, SPF, DKIM  copied unchanged (mail stays on cPanel)
_dmarc         TXT v=DMARC1; p=none; rua=mailto:...
CAA            0 issue "amazon.com"
```

Lower TTL to 300 s 24–48 h before the production cutover. Do not touch
`nailsav.podinario.rs`.

### 3.5 SES (M3)

- Verify `podinario.rs` with Easy DKIM.
- Keep MX on cPanel; SES only sends, replies go to the existing mailbox.
- Use `rezervacije@podinario.rs` as From.
- Request production access only if the account is still in the sandbox.

### 3.6 CI deploy

- Create a GitHub OIDC provider and role limited to this repository.
- Role permissions: `s3:PutObject/DeleteObject` on the bucket, CloudFront
  invalidation for the distribution.
- Add a `deploy` job after `build` on `main`:
  1. `aws s3 sync dist/ s3://podinario-frontend-prod --delete`
  2. set cache headers for HTML vs hashed assets
  3. `aws cloudfront create-invalidation --paths "/*"`
- Keep the workflow manual-approval for production (`environment: production`).

### 3.7 Monitoring and cost

- CloudWatch alarm: Lambda 5xx (M3), CloudFront 5xx, budget forecast.
- Uptime check on `/` and `/smestaj/`.
- AWS Budget $10 with alerts at $5 and $10.

---

## 4. Verification

- [ ] Staging URL serves the site over HTTPS with a valid certificate.
- [ ] `/`, `/smestaj/`, each unit page, `/404.html` return 200/404 correctly.
- [ ] `robots.txt` and `sitemap-index.xml` are reachable.
- [ ] HTML has canonical, OG and JSON-LD tags from the production domain.
- [ ] Images load from the CDN with long cache headers.
- [ ] `www` and HTTP redirect to `https://podinario.rs`.
- [ ] Mail still works (send/receive test) after DNS changes.
- [ ] Lighthouse mobile on staging: performance ≥ 95, LCP < 2 s.
- [ ] Rollback: old WordPress still reachable by IP/host; DNS TTL 300.

---

## 5. Rollback

1. Point DNS back to the old hosting A record (or restore the previous ALIAS).
2. Keep the WordPress files/database and DNS zone export for 6+ months.
3. Do not delete the old hosting account until the new site has run for at least
   one full month and Search Console shows no crawl errors.

---

## 6. Estimated cost

| Item | Monthly |
|---|---:|
| CloudFront (low volume) | $0–2 |
| S3 (site + photos) | < $1 |
| Route53 zone | $0.50 |
| ACM | $0 |
| SES | < $0.10 |
| **Total** | **≈ $1–3** |

Traffic spikes from social media are absorbed by CloudFront; the 1 TB/month free
tier covers this site's scale for a long time.
