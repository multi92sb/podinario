# Podinario — Apartment Booking & Sokobanja Guide

**Status:** Draft for review  
**Date:** 10 Nov 2026  
**Prepared for:** Milos Mijajlovic / Podinario Sokobanja  
**Reference implementation:** NailsAv (same AWS/serverless patterns)  
**Companion:** [TASKS.md](TASKS.md)

---

## 1. In one page

Replace the current WordPress site at **podinario.rs** with a modern, SEO-first web
application for the Podinario apartments in Sokobanja. Guests can check
availability, send a booking request, browse photos, read local news, and explore
Sokobanja through curated guides: walking and cycling routes, attractions, bars,
cafes and clubs.

The business goal is **more direct bookings** (fewer OTA commissions), a stronger
local brand, and a durable organic-search presence for Sokobanja-related queries.

**Core recommendation:** keep the domain `podinario.rs`, replace the WordPress
content with the new app, and 301-redirect every old URL. Do **not** shut the site
down at any point, and do not move to a new domain unless there is a strong brand
reason. `nailsav.podinario.rs` is a separate subdomain and is not affected.

**Why this shape:** NailsAv proved the AWS/serverless + admin-panel workflow. The
difference here is SEO: the public site must ship real HTML, not a client-rendered
SPA, so the recommended frontend is **Astro (static-first)** with small React
islands for the booking widget.

Realistic effort: **5–7 focused weeks**, or **10–14 weeks part-time**, plus ongoing
content work. First meaningful organic results usually take **3–6 months**; head
terms for "Sokobanja" take longer and cannot be guaranteed.

---

## 2. What exists today

| Area | Current state |
|---|---|
| Site | WordPress + Yoast SEO at `https://podinario.rs` |
| Brand | „Podinario Sokobanja" — private accommodation near the Aqua Park |
| Address | Gavrila Principa 2, Sokobanja |
| Reputation | Booking.com rating 9.3, host rating 9.9, 95+ positive reviews, 20+ years |
| Pages | Home, Privatan smeštaj, O Sokobanji, Kontakt |
| Posts | 3 (Aqua Park, 360° virtual tour, weather) |
| Plugins | Yoast, an unused/leftover hotel booking plugin (`/index.php/hotel-*` pages), HD Quiz |
| Photos | Large set under `/images/` — five units (AP1, AP2, AP4, AP5, Studio), yard, trampoline, surroundings |
| URL style | `/index.php/...` — not clean, not ideal for SEO |
| Languages | Serbian only |
| Booking | Inquiry by form / Booking.com; no availability calendar or direct booking engine |
| Other channels | Booking.com, Facebook, Instagram, LinkedIn link in footer |

**Assets to preserve:** domain age and history, existing rankings, photos, reviews,
Booking/Airbnb presence, social followers, local reputation.

**Weaknesses to fix:** dated design, weak information architecture, no English,
thin local content, no structured data, no booking engine, `index.php` URLs, heavy
WordPress stack for a tiny brochure site.

---

## 3. Goals and success metrics

| Goal | Metric | Target (first 6 months) |
|---|---|---|
| Grow direct bookings | Share of bookings that do not pay OTA commission | 25–40% of new bookings |
| Win local search | Non-brand organic clicks (Search Console) | +50–100% vs baseline |
| Rank for long-tail | Top-10 positions for chosen guide/unit queries | 30+ queries |
| Fast and stable | Core Web Vitals (LCP / INP / CLS) | LCP < 2.5 s, CLS < 0.1 |
| Trust | Google Business Profile rating and review count | Maintain 9+ / grow reviews monthly |
| Content depth | Published guide pages | 20–30 quality pages |

**Non-goals for v1:** online card payments, multi-owner marketplace, native mobile
apps, dynamic pricing AI, channel-manager replacement.

---

## 4. Product scope

### 4.1 Public site (MVP)

- Home: positioning, availability search, apartments, trust signals, local highlights.
- Apartments list and detail pages: photos, amenities, capacity, floor, prices by
  season, minimum stay, map, availability calendar.
- Booking request flow: dates, guests, contact details, validation, confirmation
  email to guest and owner.
- Gallery (apartments, yard, surroundings) with categories and fast images.
- Sokobanja guide hub:
  - News / events (`/sokobanja/novosti`).
  - Everyday guide (`/sokobanja/sta-raditi`).
  - Walking routes (`/sokobanja/pesacke-staze`).
  - Cycling routes (`/sokobanja/biciklisticke-staze`).
  - Bars, cafes, clubs (`/sokobanja/barovi-kafici`).
  - Restaurants (`/sokobanja/restorani`).
  - Attractions (Ripaljka, Ozren, Rtanj, Aqua Park, Šest Kace, Sokograd, Vrmdža).
- About, contact, FAQ, terms, privacy, cookie notice.
- Serbian (Latin) primary, English secondary, `hreflang` between them.

### 4.2 Admin (MVP)

- Secure login, admin/owner role.
- Apartments/units, amenities, capacity.
- Seasonal prices and minimum-stay rules.
- Calendar: bookings, manual blocks, blackout dates.
- Booking inbox: pending / confirmed / cancelled / completed, guest contact,
  internal notes, audit trail.
- Photo upload (S3), alt text, ordering, cover image.
- iCal import/export (Booking.com, Airbnb) to avoid double bookings.
- Settings: contact details, check-in/out, policies, iCal URLs.

### 4.3 Later (v2+)

- Card payments / deposits via a local PSP.
- Git-based or custom CMS for news/routes/POIs (owner edits without a developer).
- Automated review requests, newsletter, promo codes, gift vouchers.
- Multi-property/multi-owner support, dynamic pricing.
- German or Russian translations if analytics justify it.

---

## 5. Domain strategy

| Option | What it means | Verdict |
|---|---|---|
| **A. Keep `podinario.rs`, replace the site** | New app served at the same domain; all old URLs 301-redirect | **Recommended** — keeps 20 years of history, backlinks and Booking references |
| B. New domain (e.g. `podinario-apartmani.rs`), 301 from old | Rebrand; old domain redirects permanently | Only for a real rebrand; temporary ranking loss and extra work |
| C. Put it on `nailsav.podinario.rs` | Reuse an existing subdomain | **No** — wrong brand, splits SEO, confuses guests |
| D. Shut the site down | Nothing served | **Never do this** — loses rankings, links and trust |

Rules:

1. No downtime window longer than a few minutes; deploy staging first.
2. Every old URL must 301 to the closest new URL (see §6).
3. Keep the Google Search Console property and verify it after launch.
4. Lower DNS TTL 24–48 h before cutover.
5. Keep the old WordPress database and a full backup for at least 6 months.
6. `nailsav.podinario.rs` keeps running untouched; only the apex/`www` changes.

DNS/certificate note: CloudFront needs an ACM certificate in **us-east-1** and an
apex-capable DNS setup. If the current cPanel DNS cannot do ALIAS/CNAME flattening,
move the zone to Route53 (~$0.50/month) or Cloudflare (free). Do not use a plain
apex CNAME on a provider that does not support flattening.

---

## 6. URL map and redirects

New structure (Serbian Latin slugs, no `index.php`, no trailing surprises):

```text
/                                      Home
/smestaj                               Apartments list
/smestaj/apartman-1                    Unit detail (one per unit)
/smestaj/apartman-2
/smestaj/apartman-4
/rezervacija                           Booking request
/galerija                              Gallery
/sokobanja                             Guide hub
/sokobanja/novosti                     News list
/sokobanja/novosti/{slug}              News article
/sokobanja/sta-raditi                  Things to do
/sokobanja/pesacke-staze               Walking routes
/sokobanja/biciklisticke-staze         Cycling routes
/sokobanja/barovi-kafici               Bars, cafes, clubs
/sokobanja/restorani                   Restaurants
/sokobanja/atrakcije/{slug}            Attraction detail
/o-nama                                About
/kontakt                               Contact
/uslovi                                Terms
/privatnost                            Privacy
/en/...                                English mirror
```

Redirect map for existing URLs:

| Old | New |
|---|---|
| `/` | `/` |
| `/index.php/privatan-smestaj/` | `/smestaj` |
| `/index.php/o-sokobanji/` | `/sokobanja` |
| `/index.php/kontakt/` | `/kontakt` |
| `/index.php/2023/05/17/akva-park-podina-sokobanja/` | `/sokobanja/atrakcije/akva-park-podina` |
| `/index.php/2023/05/09/vauceri-sokobanja-srbija/` | `/sokobanja/novosti/virtuelna-tura-sokobanja` |
| `/index.php/2023/05/05/sokobanja-vremenska-prognoza/` | `/sokobanja/novosti/vremenska-prognoza-sokobanja` |
| `/index.php/hotel-*` (7 leftover pages) | `/smestaj` (or `/` for checkout/cart) |
| `/index.php/category/*`, `/index.php/author/*` | `/sokobanja/novosti` |
| `/wp-content/uploads/*` images still referenced | keep serving or 301 to new media paths |

Implementation: generate the map as data, apply it at the edge (CloudFront
Function) or in the static host config, and add automated tests that request every
old URL and assert a single 301 to a 200 page. Do not chain redirects.

---

## 7. SEO plan

The honest framing: nobody can guarantee position #1. What we can do is remove
technical obstacles, publish the best local content, earn local links and reviews,
and measure. Local-pack visibility depends heavily on the Google Business Profile,
not only the website.

### 7.1 Technical SEO checklist

- Static HTML for every public page (no client-only rendering for content).
- Unique `<title>`, meta description, H1 per page; logical H2/H3.
- Canonical URLs; `hreflang` `sr-Latn-RS` ⇄ `en`; `x-default`.
- `sitemap.xml` (pages, news, units) + `robots.txt`; RSS for news.
- Clean, stable URLs; lowercase, hyphens, no dates in news URLs (or keep dates only
  if the archive matters).
- Breadcrumbs on all inner pages.
- Open Graph and Twitter cards with a real image per page.
- Structured data (see §7.4), validated with Rich Results Test.
- Image SEO: descriptive filenames, alt text, AVIF/WebP, responsive `srcset`,
  width/height, lazy loading below the fold, eager for hero.
- Core Web Vitals: minimal JS, self-hosted or preloaded fonts with `font-display`,
  CDN caching, no layout shift from embeds/maps (click-to-load map).
- Mobile-first: 360/390 px layouts, tap targets, no horizontal scroll.
- Accessibility: contrast, focus states, labels, semantic landmarks (also a
  ranking/quality signal).
- Security/trust: HTTPS everywhere, HSTS, no mixed content.
- 404 page with useful links; 500 handled gracefully.
- No duplicate content between SR and EN — real translations, not machine dumps.

### 7.2 Information architecture and keyword map

| Page | Primary query (SR) | Secondary / EN |
|---|---|---|
| Home | `apartmani Sokobanja` | `Sokobanja accommodation`, `Sokobanja apartments` |
| Apartments list | `privatni smeštaj Sokobanja` | `private accommodation Sokobanja` |
| Unit detail | `apartman Sokobanja kod akva parka` | `apartment near Aqua Park Sokobanja` |
| Booking | `rezervacija smeštaja Sokobanja` | `book Sokobanja apartment` |
| Guide hub | `šta raditi u Sokobanji` | `things to do in Sokobanja` |
| Walking routes | `pešačke staze Sokobanja`, `Ozren planinarenje` | `Sokobanja hiking trails` |
| Cycling routes | `biciklističke staze Sokobanja` | `Sokobanja cycling routes` |
| Bars/cafes | `kafići Sokobanja`, `noćni život Sokobanja` | `Sokobanja bars` |
| Restaurants | `restorani Sokobanja` | `Sokobanja restaurants` |
| Ripaljka | `Ripaljka vodopad Sokobanja` | `Ripaljka waterfall` |
| Ozren | `Ozren Sokobanja izletište` | `Ozren Sokobanja` |
| Rtanj | `Rtanj planina izlet` | `Rtanj mountain hike` |
| Aqua Park | `akva park Podina Sokobanja` | `Aqua Park Sokobanja` |
| Weather | `Sokobanja vremenska prognoza` | `Sokobanja weather` |
| About | `Podinario Sokobanja` | `Podinario apartments` |

### 7.3 Content strategy

Clusters, each with a hub page and supporting articles, all internally linked:

1. **Stay** — units, amenities, families, parking, prices, FAQ, check-in.
2. **Sokobanja for first-time visitors** — what to see in 2/3/5 days, with kids, in
   winter, without a car, on a budget.
3. **Nature and hiking** — Ozren, Ripaljka, Sokograd, Rtanj, Vrmdža, viewpoints,
   marked trails, difficulty, GPX.
4. **Cycling** — loops, surfaces, elevation, rentals, family routes, GPX.
5. **Food and nightlife** — restaurants, cafes, bars, clubs, seasonal opening,
   local dishes.
6. **Spa and health** — banja, treatments, walking therapy, practical info.
7. **Events and news** — season openings, concerts, sports events, aqua park,
   weather and travel tips.

Editorial rules:

- One page = one search intent; 600–1,200 words of original content.
- Original photos and first-hand detail beat generic filler.
- Update seasonal pages every year with a visible "updated" date.
- Every article ends with a relevant CTA (book, see units, contact).
- No scraped or duplicated text; do not copy Booking.com descriptions.
- Content owner: Milos + owner review for local facts/opening hours.

### 7.4 Structured data

| Page type | Schema |
|---|---|
| Site-wide | `Organization`, `WebSite` with `SearchAction` |
| Home / about | `LodgingBusiness` (`Apartment`/`BedAndBreakfast` style) with address, geo, amenities, price range, check-in/out, images |
| Unit pages | `Apartment` + `Accommodation` details, `Offer` per season |
| News | `Article` / `NewsArticle` with author, dates, image |
| Routes | `ItemList` of `TouristTrip`/`ExerciseAction`; `Place` per trailhead |
| Attractions | `TouristAttraction` + `GeoCoordinates` |
| POIs | `BarOrPub`, `CafeOrCoffeeShop`, `Restaurant`, `NightClub` |
| FAQ | `FAQPage` (only real on-page Q&A) |
| All inner pages | `BreadcrumbList` |

Rating rule: do not add self-serving `AggregateRating` markup for Podinario's own
reviews — Google disallows it for LocalBusiness. Show the Booking rating as plain
content with a link, or implement eligible third-party review markup only if it
complies.

### 7.5 Local SEO

- Claim/optimize **Google Business Profile**: exact name, NAP (name, address,
  phone), category (guest house / apartment), hours, attributes, photos monthly.
- Consistent NAP on Booking, Airbnb, Facebook, Instagram, local directories,
  tourism organization listings.
- Embed a map (click-to-load) and clear directions/parking info on contact.
- Review engine: ask every satisfied guest for a Google review at checkout, reply
  to every review, never buy reviews.
- Local citations: Sokobanja tourism organization, municipality, Banja listings,
  regional portals.
- Seasonal posts tied to real events and openings.

### 7.6 Off-page (links and mentions)

- Booking.com and Airbnb profiles linking to the site where allowed.
- Local tourism organizations, spa/banja portals, hiking/cycling communities.
- Partnerships with local restaurants, bike rental, Aqua Park.
- Guest posts / interviews on Serbian travel blogs.
- YouTube/Instagram content that links back; Google Business posts.
- Avoid paid link schemes; prioritize 10–20 genuinely relevant links.

### 7.7 Measurement

- Google Search Console: coverage, queries, CTR, Core Web Vitals.
- Analytics: GA4 or Plausible (privacy-friendly); consent banner for cookies.
- Events: availability search, unit view, booking request start/submit, contact.
- Rank tracking for the keyword map (weekly/monthly).
- Monthly report: clicks, top pages, bookings, conversion rate, actions.
- Baseline captured **before** launch (traffic, rankings, indexed pages, backlinks).

### 7.8 Expectations

| Timeframe | What to expect |
|---|---|
| Week 0–2 after launch | Reindexing, possible small ranking dip from migration |
| Month 1–3 | New pages indexed; long-tail impressions grow; direct bookings start |
| Month 3–6 | Stable rankings for guide/long-tail queries; measurable direct bookings |
| Month 6–12 | Authority grows; competitive head terms become realistic |
| Always | #1 is not guaranteed; Google Business Profile and reviews drive the local pack |

---

## 8. Architecture

### 8.1 Stack decision

| Option | SEO | Speed to build | Fit | Verdict |
|---|---|---|---|---|
| **Astro + islands + Tailwind** | Excellent (static HTML) | High | Reuses React skills, content collections for news/routes | **Recommended** |
| Next.js (SSR/SSG) | Excellent | Medium | More moving parts, hosting complexity | Good alternative |
| React SPA (NailsAv style) | Weak without prerender | High | Needs prerender/SSR anyway | Not for this site |
| WordPress redesign | Medium | Medium | Plugin maintenance, slower, harder booking UX | Not recommended |

### 8.2 Diagram

```text
Browser
  │
  ▼
CloudFront (podinario.rs, ACM us-east-1)
  ├── /*          → S3 static Astro build
  ├── /api/*      → API Gateway → Lambda → DynamoDB / SES / S3
  ├── /media/*    → S3 media bucket (OAC, cached, no presigned URLs)
  └── /admin/*    → S3 admin SPA (auth-protected API)
        │
        └── iCal sync (EventBridge schedule) → Booking.com / Airbnb feeds
```

Environments: `dev` (local DynamoDB), `stage` (staging subdomain, noindex),
`prod` (podinario.rs). Separate stacks and tables, same as NailsAv.

### 8.3 Frontend

- Astro + TypeScript + Tailwind.
- Content collections (MDX/JSON) for news, routes, POIs, attractions — versioned in
  Git, built to HTML, no database needed for public content in v1.
- React islands only where interaction is needed: availability search, calendar,
  gallery lightbox, map filters.
- i18n: `/` Serbian, `/en/` English; shared components, translated content files.
- Map: Leaflet/MapLibre with OpenStreetMap tiles, click-to-load to protect LCP;
  GPX download per route.
- Images: build-time optimization (Astro assets) to AVIF/WebP + `srcset`.

### 8.4 Backend and data

Reuse the NailsAv patterns (Serverless Framework, TypeScript, Zod, repositories,
Jest) in a **new stack/repo** — do not couple the two brands.

DynamoDB single table (name examples):

| Entity | PK / SK | Purpose |
|---|---|---|
| Unit | `UNIT#{id}` / `META` | Name, slug, capacity, amenities, base price |
| Price rule | `UNIT#{id}` / `RATE#{from}` | Season dates, nightly price, min stay |
| Block | `UNIT#{id}` / `BLOCK#{start}` | Owner stay / maintenance |
| Booking | `BOOKING#{id}` / `META` | Dates, guests, contact, status, total, source |
| Audit | `AUDIT` / `{timestamp}#{id}` | Who changed what |
| User | `USER#{id}` / `PROFILE` | Admin/owner auth |

Access patterns: list units; get unit; bookings by unit/date range; bookings by
email; pending inbox; availability overlap check. For a handful of units, query by
unit and filter date overlap in code — no need for a complex date GSI.

Content (news, routes, POIs) lives in the repo as MDX, so the site stays static and
fast; a Git-based CMS or custom admin can be added later if the owner wants to edit
without a deploy.

### 8.5 Media

- Private S3 bucket; CloudFront `/media/*` with OAC; long cache + versioned keys.
- Upload via admin (presigned PUT), generate responsive variants at upload or build.
- Never serve presigned S3 URLs on public pages (NailsAv currently does; fix here).
- Photos: 1600–2000 px long edge, AVIF/WebP, descriptive filenames and alt text.
- Video (if added): short MP4/WebM, poster image, `preload="metadata"`, CloudFront.

### 8.6 Delivery and operations

- GitHub Actions: type-check, tests, build, deploy; CloudFront invalidation.
- Environments and secrets like NailsAv (`runServerlessWithEnv` pattern).
- Budget alert ($10/month, alerts at $5/$10).
- CloudWatch alarms for API 5xx and Lambda errors; uptime check.
- Backups: DynamoDB PITR; Git history for content; WordPress export kept.

### 8.7 Cost estimate

| Item | Monthly |
|---|---|
| CloudFront (low volume, 1 TB free tier) | $0–2 |
| S3 (site + photos) | < $1 |
| Lambda + API Gateway + DynamoDB (few units) | $0–2 |
| SES (transactional email) | < $0.10 |
| Route53 zone (if used) | $0.50 |
| Domain renewal | ~$1/month equivalent |
| **Total** | **~$1–5/month** |

Main cost is build time and content production, not infrastructure. Play Store is
irrelevant here; a PWA can be added later for installability.

---

## 9. Booking engine

### 9.1 Flow

1. Guest picks dates + guests → availability results (unit cards with price).
2. Unit detail → "Pošalji upit / Rezerviši".
3. Form: name, email, phone, dates, guests, message, consent checkbox.
4. Validation + rate limit; store as `PENDING`; email guest + owner (SES).
5. Owner confirms/declines in admin; guest gets a status email.
6. Dates become blocked on confirm; cancellation frees them.
7. The owner can close any unit for any date range at any time (owner stay,
   maintenance, offline); closed dates are shown as unavailable and cannot be
   requested.
8. Optional: deposit by bank transfer with instructions; balance on arrival.

### 9.2 Statuses

`PENDING` → `CONFIRMED` → `COMPLETED`; `CANCELLED` (guest or owner); `NO_SHOW`.
Store timestamps (`createdAt`, `confirmedAt`, `cancelledAt`, `updatedAt`) and an
audit event per change.

### 9.3 Rules

- Check-in/out times, minimum stay (e.g. 2 nights in season), changeover days if any.
- Price calculation: nightly rate per unit (fixed for the season for now; seasonal
  rates later) × nights + cleaning fee + tourist tax.
- Children/infants, extra bed, pets — explicit rules.
- Cancellation policy text shown before submit and in confirmation email.
- Double-booking prevention: transactional check on confirm; iCal import for OTA
  reservations; owner-controlled closures per unit.

### 9.4 iCal sync

- Each unit has an import URL (Booking.com, Airbnb) and an export URL.
- Scheduled Lambda (every 15–30 min) parses ICS, maps UIDs to blocks, updates.
- Export feed must be read-only and stable; include confirmed bookings only.
- Manual "sync now" button in admin; log sync results and failures.

### 9.5 Legal and operations (Serbia)

- Guest registration via **eVisitor** within the legal deadline; tourist tax.
- Categorization of the accommodation and displayed category.
- Privacy policy, terms, cookie consent; data retention for guest records.
- Fire/safety and house rules; ID collection at check-in.
- Invoices/receipts; keep business and private bookings distinct.
- Confirm exact obligations with an accountant; this plan is not legal advice.

---

## 10. Content model

### 10.1 News

Fields: title, slug, date, cover image, excerpt, body (MDX), tags, language,
related unit/route, `updatedAt`. Cadence: 2–4 posts/month in season.

### 10.2 Routes (walking and cycling)

Fields: name, slug, type (walk/bike), distance, duration, ascent, difficulty,
surface, family-friendly, start point (lat/lng), description, steps, photos, GPX
file, map, parking, water/food stops, language.

Suggested initial set:

| Route | Type | Approx. | Difficulty |
|---|---|---|---|
| Sokobanja–Ozren promenade | walk | 5 km | easy |
| Sokobanja–Ripaljka waterfall | walk | 6 km | easy/medium |
| Sokobanja–Sokograd fortress | hike | 8 km | medium |
| Moravica riverside / Šest Kace | walk | 4 km | easy |
| Sokobanja–Vrmdža loop | bike | 15–20 km | medium |
| Village loop (Jošanica, Vrmdža) | bike | 25–35 km | medium |
| Rtanj excursion (drive + hike) | excursion | 1,656 m peak | hard |

Verify every distance/elevation with GPS before publishing; do not guess.

### 10.3 POIs (bars, cafes, clubs, restaurants)

Fields: name, category, slug, address, coordinates, phone, Instagram, hours,
seasonality, price range, description, photos, "verified on" date, status.
Editorial policy: factual, no defamatory claims, update hours seasonally, mark
closed venues instead of deleting history.

### 10.4 Photos

- At least 12–20 per unit: exterior, entrance, living room, kitchen, bedroom,
  bathroom, terrace, view, parking, yard, surroundings.
- Consistent order; hero image chosen for each page.
- Alt text describes the actual scene ("Apartman 1 — dnevna soba sa trosedom").
- No watermarks; keep originals; compress before upload.

---

## 11. Delivery plan

| Phase | Outcome | Estimate | Depends on |
|---|---|---|---|
| 0. Discovery | Baseline, keyword map, unit/pricing data, photo audit, DNS decision | 2–3 d | Owner input |
| 1. Foundation | Repo, Astro/Tailwind, design system, staging deploy, CI | 3–4 d | Phase 0 |
| 2. Public site + SEO skeleton | Home, units, guide shell, legal, metadata, sitemap, schema | 5–7 d | Phase 1 |
| 3. Booking backend | DynamoDB, availability API, requests, emails, tests | 5–7 d | Phase 1 |
| 4. Booking UI | Search, calendar, form, confirmation, mobile | 4–5 d | Phase 3 |
| 5. Admin | Auth, units/prices/blackouts, inbox/calendar, photos, iCal | 5–7 d | Phase 3 |
| 6. Content production | 20–30 guide pages, routes + GPX, POIs, news | 5–10 d | Phase 2 (parallel) |
| 7. Migration + launch | 301 map, content parity, SEO QA, GSC/GBP, cutover | 2–3 d | Phases 2–6 |
| 8. Post-launch | Monitoring, fixes, 30/60/90 SEO review | ongoing | Launch |

Critical path: 0 → 1 → 2/3 → 4/5 → 7. Content (6) runs in parallel with 3–5.
MVP without admin content CRUD and without iCal sync is roughly 3 weeks.

---

## 12. What I can do / what you must provide

**I can build:** repo and architecture, Astro site, design, SEO implementation,
booking API, admin panel, tests, deployment, migration scripts, schema, sitemaps,
performance and accessibility fixes, content templates.

**You must provide/decide:**

- Unit inventory: how many units, names, capacity, beds, amenities, exact prices,
  minimum stay, cleaning fee, check-in/out.
- Photos and permission to publish them; ideally new professional photos.
- Legal facts: categorization, eVisitor process, tourist tax, cancellation policy.
- Google Business Profile access, Search Console access, domain/DNS access,
  Booking/Airbnb iCal URLs (or credentials to export).
- Local knowledge: routes, bars, cafes, opening hours, events; review of Serbian
  and English copy.
- Brand assets: logo (current is low-res), preferred colors, tone.

---

## 13. Risks and mitigations

| Risk | Impact | Mitigation |
|---|---|---|
| Ranking dip after migration | Lost traffic/bookings | Full 301 map, content parity, staging, monitor GSC daily for 2 weeks |
| Expectation of "#1 for Sokobanja" | Disappointment | Set realistic 3–12 month horizon; focus on long-tail and GBP |
| Thin or duplicated content | No rankings | Original photos/text, 20–30 real pages, no scraping |
| Double bookings | Angry guests | iCal import, transactional confirm, manual block discipline |
| Content goes stale | Trust/SEO loss | Seasonal review checklist, "verified" dates, owner cadence |
| Scope creep (payments, marketplace) | Delay | Freeze v1 scope; ship booking requests first |
| Legal gaps (registration, tax) | Fines | Confirm with accountant; add eVisitor workflow before launch |
| Single-person dependency | Bus factor | Documentation, admin panel, Git-based content |

---

## 14. Open decisions

1. Keep `podinario.rs` as the brand/domain? **Recommend yes.**
2. Confirm the five units and names (AP1, AP2, AP4, AP5, Studio; no AP3) — see
   [unit catalog](../discovery/07-unit-catalog.md).
3. Instant booking vs request-to-book for v1? **Recommend request-to-book.**
4. Deposit/payment in v1 or later? **Recommend later.**
5. English only, or add German/Russian? **Recommend SR + EN first.**
6. Content editing: MDX in repo first, Git CMS later? **Recommend yes.**
7. DNS: Route53, Cloudflare, or keep cPanel with flattening? Decide before staging.
8. Who writes/approves local guide content and how often?

---

## 15. Launch checklist (summary)

- All old URLs return one 301 to a 200 page; no redirect chains.
- `sitemap.xml` and `robots.txt` correct; staging is `noindex`.
- Titles, descriptions, canonicals, hreflang, OG images on every page.
- Structured data validates; no fake ratings.
- Core Web Vitals green on mobile; images optimized.
- Booking request tested end-to-end in production (guest + owner emails).
- iCal import/export tested with real Booking/Airbnb feeds.
- Admin login, roles, audit, backups verified.
- GSC + analytics verified; GBP updated; NAP consistent.
- Legal pages live; consent banner works.
- Monitoring/alerts and budget alert active.
- WordPress backup retained; rollback plan documented.

Detailed tickets and acceptance criteria: [TASKS.md](TASKS.md).
