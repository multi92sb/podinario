# Discovery — M0 outputs

This folder contains the "before" picture of `podinario.rs` and the decisions that
shape the rebuild. Everything is reproducible with the scripts in `tools/`.

## Start here

1. [SEO and technical baseline](01-seo-baseline.md) — what the current site is and
   what is broken.
2. [Keyword and page map](02-keyword-map.md) — what people search for and which
   page answers it.
3. [Asset inventory](03-asset-inventory.md) — photos, sizes and gaps.
4. [Technical decisions](04-technical-decisions.md) — domain, DNS, stack, security.
5. [Open questions](05-open-questions.md) — what the owner must answer.
6. [Unit data template](06-unit-data-template.md) — pricing and unit facts to fill.

Raw data:

| File | What it is |
|---|---|
| `data/crawl.json` | All 16 sitemap URLs with status, timing, metadata, headings, images, schema |
| `data/lighthouse-mobile.json` | Lighthouse 13.6 mobile report for the homepage |
| `data/images.json` | 70 images with bytes, dimensions and area |
| `data/keywords.json` | 227 autocomplete suggestions from 42 seeds |
| `data/dns.json` | Nameservers, A/MX/TXT/CAA/DMARC for `podinario.rs` |
| `data/unit-data-template.csv` | Empty sheet for unit/pricing facts |

## M0 task status

| Task | Status | Notes |
|---|---|---|
| POD-01 SEO baseline | **Partial** | On-site crawl, Lighthouse, DNS done; Search Console/GA/backlink baseline blocked on access |
| POD-02 Keyword map | **Done** | Autocomplete baseline; volumes to validate with GSC/keyword tool |
| POD-03 Unit inventory | **Blocked** | Template ready; needs owner facts |
| POD-04 Photo audit | **Done** | Inventory and gaps documented; 42 files still need owner labeling |
| POD-05 Legal/ops inputs | **Blocked** | eVisitor, categorization, tax, cancellation policy |
| POD-06 DNS/CDN decision | **Done** | Recommendation: Route53 (or Cloudflare); execution needs registrar access |
| POD-07 Brand/design direction | **Partial** | Direction proposed in plan; logo/photo decisions pending |

## Five findings that matter most

1. **The site is tiny:** 16 URLs, 4 real pages, 3 posts, 7 leftover hotel-plugin
   pages. Only the homepage has a meta description.
2. **It is slow on mobile:** Lighthouse performance 55, LCP 9.3 s, 3 MB page — the
   Elementor front end is the bottleneck.
3. **Media is heavy and misnamed:** 70 images, 14.5 MB, 32 camera/phone
   filenames, 14 below 1000 px, 57 images on one page.
4. **Domain and reputation are assets:** Booking 9.3, host 9.9, 20+ years. Keep the
   domain and redirect every old URL.
5. **Measurement is already half-installed:** Site Kit and GTM are present; getting
   Search Console access is the fastest way to real data.

## Reproduce

```bash
node tools/baseline-crawl.mjs
node tools/photo-audit.mjs
node tools/keyword-research.mjs
node tools/dns-check.mjs
```

The scripts only read public pages. Lighthouse is optional:

```bash
npx lighthouse https://podinario.rs/ --only-categories='performance,accessibility,best-practices,seo' \
  --output=json --output-path=docs/discovery/data/lighthouse-mobile.json \
  --chrome-flags="--headless=new --no-sandbox --disable-gpu"
```

## Next step

M1 starts when the owner confirms domain/DNS, five unit/pricing facts and photo
ownership. Until then, the next useful work is writing the first content pages
against the keyword map and preparing the Astro skeleton.
