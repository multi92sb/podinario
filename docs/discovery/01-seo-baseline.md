# SEO and technical baseline — podinario.rs

**Date:** 10 Nov 2026  
**Scope:** public WordPress site, 16 URLs from the sitemap  
**Data:** [`data/crawl.json`](data/crawl.json), [`data/lighthouse-mobile.json`](data/lighthouse-mobile.json), [`data/images.json`](data/images.json), [`data/dns.json`](data/dns.json)  
**Reproduce:** `node tools/baseline-crawl.mjs`, `node tools/photo-audit.mjs`, `node tools/dns-check.mjs`

This is the "before" picture. It is intentionally blunt: the point is to know
what we are replacing, not to criticize the current site.

---

## Executive summary

- **16 indexable URLs**, of which only **4 are real content pages** and 3 are blog
  posts. Seven are leftover `hotel-*` pages from an unused booking plugin, plus an
  author archive and a category archive. The site is much smaller than it looks.
- **15 of 16 pages have no meta description.** Only the homepage has one.
- **7 of 16 pages do not have exactly one H1**; the homepage has none.
- Median page length is **82 words**; the average (154) is inflated by the homepage
  quiz text. There is very little indexable text.
- The site is **Serbian content marked as `lang="en-US"`**, with **no English
  version** and no `hreflang`.
- **HTTP and `www` serve 200 instead of redirecting** to `https://podinario.rs`.
- **Mobile Lighthouse: performance 55/100, LCP 9.3 s, TBT 460 ms, 3.0 MB page.**
  The bottleneck is Elementor/JavaScript and media, not server response (median
  TTFB 68 ms, though some cold `hotel-*` pages took ~7 s).
- **70 unique local images, 14.5 MB**, 32 with camera/phone filenames
  (`viber_image_*`, `IMG_*`), 14 below 1000 px wide, and one 964 KB PNG screenshot.
  The apartments page loads 57 images.
- WordPress stack: **WordPress 7.1.4, Astra, Elementor + Elementor Pro, WPForms,
  WP Hotel Booking, HD Quiz, Site Kit by Google, GTM**. Elementor logs a console
  error on the homepage (`IntersectionObserver` in the load-more module).
- Structured data exists (Yoast defaults: WebPage, Article, Organization,
  Breadcrumb) but there is **no `LodgingBusiness` / `Apartment` markup** and no
  offer/price data.
- Site Kit and Google Tag Manager are already installed, which should make
  Search Console and analytics access easier.

**Conclusion:** the domain and reputation are valuable, the content layer is thin,
and the front end is heavy. A static Astro rebuild with real content and clean URLs
removes most of these problems at once.

---

## 1. Indexable URL inventory

| URL | Type | Title | Meta description | H1 | Words |
|---|---|---|---|---:|---:|
| `/` | page | Home - Podinario Sokobanja | 121 chars | 0 | 913* |
| `/index.php/privatan-smestaj/` | page | Privatan Smeštaj - Podinario Sokobanja | — | 0 | 172 |
| `/index.php/o-sokobanji/` | page | O Sokobanji - Podinario Sokobanja | — | 0 | 125 |
| `/index.php/kontakt/` | page | Kontakt - Podinario Sokobanja | — | 0 | 72 |
| `/index.php/2023/05/17/akva-park-podina-sokobanja/` | post | Akva Park Sokobanja - … | — | 0 | 182 |
| `/index.php/2023/05/09/vauceri-sokobanja-srbija/` | post | Sokobanja-virtuelna tura 360 - … | — | 0 | 37 |
| `/index.php/2023/05/05/sokobanja-vremenska-prognoza/` | post | Sokobanja Vremenska Prognoza - … | — | 0 | 82 |
| `/index.php/hotel-rooms/` | page | Rooms Archive - … | — | 1 | 58 |
| `/index.php/hotel-cart/` | page | Hotel Cart - … | — | 1 | 61 |
| `/index.php/hotel-checkout/` | page | Hotel Cart - … | — | 1 | 61 |
| `/index.php/hotel-search/` | page | Hotel Booking Search - … | — | 1 | 103 |
| `/index.php/hotel-account/` | page | Hotel Account - … | — | 1 | 47 |
| `/index.php/hotel-term-condition/` | page | Terms and Conditions - … | — | 1 | 47 |
| `/index.php/hotel-thank-you/` | page | Hotel Thank You - … | — | 1 | 47 |
| `/index.php/category/sokobanjske-novosti/` | archive | Sokobanjske novosti Archives - … | — | 1 | 232 |
| `/index.php/author/admin_gko8rn7i/` | archive | admin, Author at … | — | 1 | 230 |

\* Homepage word count includes the quiz interface.

Additional observations:

- Titles all follow `Page - Podinario Sokobanja`; the homepage title is
  **"Home - Podinario Sokobanja"**, which wastes the most important title on the
  site (no "apartmani" or "Sokobanja" positioning).
- `hotel-rooms` canonical points to `/index.php/rooms/`, a different URL, but the
  page itself returns 200 — a duplicate/canonical mismatch.
- `hotel-checkout` shares the title "Hotel Cart" with `hotel-cart`.
- Two sitemap systems exist: WordPress core `wp-sitemap.xml` and Yoast
  `sitemap_index.xml`; `robots.txt` points only to the Yoast one.

---

## 2. Crawl, indexing and duplicate signals

| Check | Result | Impact |
|---|---|---|
| `http://podinario.rs/` | 200 (no redirect) | Duplicate insecure host; no HSTS |
| `https://www.podinario.rs/` | 200 (no redirect) | Duplicate host; canonical saves it but wastes crawl |
| `http://www.podinario.rs/` | 200 (no redirect) | Same |
| `https://podinario.rs/` | 200 | Correct host |
| Canonical tags | self-referencing `https://podinario.rs/...` | Correct host, inconsistent URLs |
| `robots.txt` | valid, `Disallow:` empty, points to Yoast sitemap | Fine, but two sitemaps |
| 404 handling | returns 404 | Correct |
| `wp-json` | public | Normal for WordPress; not a blocker |
| `lang` attribute | `en-US` on Serbian content | Wrong language signal |
| `hreflang` | none | No English targeting |
| Open Graph | present (Yoast) | OK |
| Security headers | no HSTS/CSP/CAA; no DMARC | Hardening needed |

---

## 3. Performance baseline (Lighthouse 13.6, mobile)

| Metric | Value | Target |
|---|---:|---:|
| Performance score | **55** | ≥ 90 |
| FCP | 3.7 s | < 1.8 s |
| **LCP** | **9.3 s** | < 2.5 s |
| TBT | 460 ms | < 200 ms |
| Speed Index | 3.8 s | < 3.4 s |
| TTI | 14.5 s | < 3.8 s |
| CLS | 0 | < 0.1 |
| Total page weight | 3,073 KiB | < 1,000 KiB |
| Server response | 30 ms | < 600 ms |

Other Lighthouse results: **accessibility 93**, **best practices 96**, **SEO 100
on the homepage only** (the other 15 pages fail basic description checks).

Accessibility issues:

- colour contrast failures;
- heading order not sequential (theme uses H2/H4 without H1);
- links without discernible names (icon-only social links).

Best-practices issue:

- `TypeError: Failed to execute 'observe' on 'IntersectionObserver'` from
  `elementor-pro` load-more, logged on the homepage.

Crawl timings (all 16 URLs): median TTFB **68 ms**, but cold `hotel-*` pages took
**6.9–7.1 s**. HTML weight median 146 KB, max 250 KB. So the SEO problem is not
primarily the server; it is front-end weight, JavaScript and the sheer number of
unoptimized images.

---

## 4. Media baseline

| Area | Count | Weight | Notes |
|---|---:|---:|---|
| Apartment 4 | 11 | 1.4 MB | 10 interiors + shared trampoline; 1024×768 |
| Apartment 2 | 15 | 2.8 MB | Living room, hallway, bedroom, tea kitchen, bathroom, terrace, yard, 2026 photos |
| Apartment 1 | 10 | 1.3 MB | Living room ×3, kitchen, dining, bedroom, bathroom, house |
| Apartment 5 | 9 | 3.0 MB | 2023 camera set (2560×1920), coherent |
| Studio | 12 | 4.7 MB | 2025 phone set, heaviest gallery |
| Shared exterior | 5 | 0.7 MB | Yard, house, trampoline; repeated across units |
| Attractions | 6 | 0.5 MB | Rtanj ×3, Aqua Park ×2, Šest Kace ×1 |
| Brand | 1 | 0.06 MB | Logo (displayed at 261×87) |
| **Unique total** | **70** | **14.5 MB** | 32 files with camera/phone names |

Problems:

- 14 images are below 1000 px wide (some 300 px thumbnails are used as content).
- 12 phone photos are portrait 1536×2048 and up to 629 KB.
- The 964 KB screenshot (virtual tour) is a PNG used as a blog image.
- The apartments page loads 57 images at once (five unit carousels); no `srcset`,
  no AVIF/WebP for most, no meaningful alt text (`alt` often repeats the filename).
- Duplicate yard photos appear under multiple units.

Recommendation: keep the originals, but curate 12–20 photos per unit, rename
`ap1-living-room-01.jpg`, compress to AVIF/WebP at 1600–2000 px long edge, write
real alt text, and never show a 300 px thumbnail as a hero image.

Full list and measurements: [`data/images.json`](data/images.json).

---

## 5. Structured data

Present (Yoast defaults):

- `WebPage`, `Article`, `Organization`, `WebSite`, `SearchAction`,
  `BreadcrumbList`, `ImageObject`, `Person`.

Missing:

- `LodgingBusiness` / `Apartment` with address, geo, amenities, check-in/out;
- `Offer` / price range per unit and season;
- `TouristAttraction` for Ripaljka, Ozren, Rtanj, Aqua Park, Sokograd, Vrmdža;
- `BarOrPub` / `CafeOrCoffeeShop` / `Restaurant` for local guide entries;
- `TouristTrip` / route data for walking and cycling pages;
- `FAQPage` for real on-page questions.

No self-serving review markup should be added; show the Booking score as content.

---

## 6. Measurement already in place

- **Site Kit by Google 1.191.0** is installed (Search Console + Analytics link).
- **Google Tag Manager** is present in the homepage HTML.
- **Yoast SEO** handles titles, sitemaps and basic schema.
- Analytics/consent state must be verified before launch; the current site does not
  appear to have a cookie banner.

Because Site Kit is already connected, the owner can grant access instead of
starting from zero. This is the fastest path to a real keyword/click baseline.

---

## 7. Migration constraints discovered

1. Old URLs use `/index.php/...`; new URLs are clean. A full 301 map is mandatory.
2. Images live at `/images/...`, not `/wp-content/uploads/`; keep old media URLs
   alive or redirect them.
3. `www` and `http` duplicate the apex; fix at the edge during cutover.
4. The domain uses cPanel nameservers (`ns5/ns6.hosting022.com`) with an apex A
   record; CloudFront needs ALIAS/flattening (see
   [technical decisions](04-technical-decisions.md)).
5. Mail is on the same shared server (`MX -> podinario.rs`), so DNS changes must
   preserve MX/SPF records.
6. The `hotel-*` pages are dead weight but may have leftover links; redirect them
   to `/smestaj` rather than deleting without a redirect.

---

## 8. Priority problems to solve

| Priority | Problem | Fix in the new build |
|---|---|---|
| P0 | Thin content, no descriptions, no H1 | Real pages + per-page metadata |
| P0 | Slow, heavy Elementor front end | Static Astro HTML, optimized images |
| P0 | `index.php` URLs and hotel leftovers | Clean IA + 301 map |
| P1 | No English, wrong `lang` | SR/EN with hreflang |
| P1 | No lodging schema | `LodgingBusiness`/`Apartment` + offers |
| P1 | HTTP/www duplicates | Edge redirects + HSTS |
| P2 | Non-descriptive photos, low-res assets | Rename, reshoot, compress, alt text |
| P2 | Dead hotel plugin pages | Redirect and remove |

---

## 9. Baseline gaps (blocked on access)

Not yet captured, because they require owner access:

- Search Console queries, clicks, impressions, average position, coverage;
- GA4/GTM traffic and conversion baseline;
- backlink profile (Ahrefs/Semrush or Search Console links);
- Google Business Profile insights (views, calls, direction requests);
- Booking.com/Airbnb listing traffic and conversion.

Once access is available, add these to `data/baseline-external.json` and append a
short section here. Do not launch without this snapshot — otherwise the migration
cannot be evaluated.
