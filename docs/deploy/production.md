# Production environment — podinario.rs

**Cutover date:** 26 Nov 2026 (in progress)
**Previous site:** WordPress on Akton hosting (82.214.95.141), kept live until
all redirects are verified. Rollback = restore the old A record / nameservers.

---

## Resources

| Resource | Value |
|---|---|
| S3 bucket | `podinario-frontend-prod` (eu-west-1, versioned, private) |
| CloudFront distribution | `E3GX75WVNJ3HVD` |
| CloudFront domain | `d2ajctfkf3qsoq.cloudfront.net` |
| Origin access control | `E1EAC2MGDZDGMQ` |
| Viewer-request function | `podinario-prod-viewer-request` (code in `infra/cloudfront/`) |
| ACM certificate | `bff892f1-a3d2-4f33-bef1-b49f58798870` (us-east-1, ISSUED) |
| Route53 hosted zone | `Z02464461YKX7DNOY67YN` |
| API Gateway | `zcywnz5msi` (eu-west-1) |
| DynamoDB table | `PodinarioBooking-prod` |
| Backend stack | `podinario-booking-prod` |
| Admin credentials | `backend/.admin-credentials-prod.txt` (gitignored) |

Staging (`EQTKVI43OFQXL`, `podinario-booking-stage`) stays untouched as a
preview/rollback reference. `nailsav.podinario.rs` is independent and was not
modified.

## Nameservers

Changed in the Akton/WHMCS client area (registrar) from
`ns5/ns6.hosting022.com` to:

```
ns-262.awsdns-32.com
ns-1995.awsdns-57.co.uk
ns-629.awsdns-14.net
ns-1149.awsdns-15.org
```

The Route53 zone was created as an **exact copy** of the cPanel zone first
(export: `dns-zone-before-cutover.md`), so the NS switch itself changed
nothing. The cutover is the apex/www record flip inside Route53:

- `podinario.rs` A (old IP) → **ALIAS** `d2ajctfkf3qsoq.cloudfront.net`
- `www.podinario.rs` CNAME `podinario.rs` → CNAME `d2ajctfkf3qsoq.cloudfront.net`
  (the function 301s www → apex)

Preserved unchanged: MX (cPanel mail), SPF, cPanel DKIM, all three SES DKIM
CNAMEs, cPanel service subdomains, nailsav records, ACM validation CNAMEs
(kept for certificate auto-renewal).

## WordPress 301 map

Implemented in `infra/cloudfront/prod-viewer-request.js`. Old URL inventory
came from the Yoast sitemap plus a crawl of the live site (the old site had no
per-apartment pages; all five units were listed on `privatan-smestaj`).

| Old | New |
|---|---|
| `/index.php/privatan-smestaj/`, `/index.php/hotel-rooms/` | `/smestaj/` |
| `/index.php/hotel-search/`, `hotel-cart`, `hotel-checkout`, `hotel-account`, `hotel-thank-you` | `/#dostupnost` |
| `/index.php/hotel-term-condition/` | `/uslovi-rezervacije/` |
| `/index.php/kontakt/` | `/#kontakt` |
| `/index.php/o-sokobanji/` | `/sokobanja/` |
| `/index.php/2023/05/17/akva-park-podina-sokobanja/` | `/sokobanja/atrakcije/akva-park/` |
| `/index.php/2023/05/05/sokobanja-vremenska-prognoza/` | `/sokobanja/` |
| `/index.php/2023/05/09/vauceri-sokobanja-srbija/` | `/sokobanja/` |
| `/index.php/category/…`, `/index.php/author/…` | `/sokobanja/` |
| `/index.php/feed/`, `/index.php/comments/feed/`, `/index.php/hotel-rooms/feed/` | `/` |
| `/images/*` (old upload base) | `/galerija/` |
| `wp-json`, `wp-admin`, `wp-login`, `xmlrpc`, `wp-content`, `wp-includes` | **410 Gone** |

Bare variants without `/index.php` are mapped too. `www` 301s to the apex with
path and query preserved.

## Booking.com connections

The five `Podinario.rs` import connections in the Booking extranet must point
at `https://podinario.rs/api/ical/<unit>/<token>.ics`. `ICAL_SECRET` is
unchanged from staging, so the tokens are identical — only the host changes.

## Deploy an update

Frontend (manual until CI is extended):

```bash
npm run build
aws s3 sync dist/ s3://podinario-frontend-prod/ --delete \
  --cache-control "public,max-age=300" --region eu-west-1
aws s3 cp dist/_astro/ s3://podinario-frontend-prod/_astro/ --recursive \
  --cache-control "public,max-age=31536000,immutable" --region eu-west-1
aws cloudfront create-invalidation --distribution-id E3GX75WVNJ3HVD \
  --paths "/*" --region us-east-1
```

Backend:

```bash
cd backend
$env:TABLE_NAME="PodinarioBooking-prod"; $env:AWS_REGION="eu-west-1"
npx serverless deploy --stage prod
```

## Rollback

1. In Route53: apex A → `82.214.95.141`, www CNAME → `podinario.rs` (TTL 300).
2. If DNS itself must revert: nameservers back to `ns5/ns6.hosting022.com` in
   the WHMCS client area; the cPanel zone was never modified.
3. Old WordPress files/database remain on the hosting account. Do not cancel
   the hosting until the new site has run a full month without crawl errors.