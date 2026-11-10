# Podinario — Task Breakdown

**Companion to:** [PLAN.md](PLAN.md)  
**Status:** Draft  
**M0 progress:** see [discovery/README.md](../discovery/README.md)  
**Date:** 10 Nov 2026

Each ticket is small enough to finish and verify on its own. Estimates are focused
dev days. Dependencies are hard blockers; items within a milestone can usually run
in parallel.

---

## Milestone M0 — Discovery and baseline (2–3 days)

| ID | Task | Depends | Est. | Done when |
|---|---|---|---|---|
| POD-01 | Capture SEO baseline: GSC exports (queries, pages, coverage), current rankings for target keywords, indexed pages, backlinks, traffic, and a full crawl of `podinario.rs` | — | 0.5 | Baseline folder committed; top 50 URLs and queries listed |
| POD-02 | Keyword and page map for SR + EN (home, units, guide, routes, POIs, attractions) | POD-01 | 0.5 | Table of page → primary/secondary query approved |
| POD-03 | Unit inventory: names, capacity, beds, amenities, floor, prices by season, min stay, fees, check-in/out, policies | — | 0.5 | Signed-off data sheet; no placeholders left (five units extracted; seasonality/fees pending owner) |
| POD-04 | Photo audit: collect originals, dedupe, pick hero/covers, note missing shots, confirm publishing rights | — | 0.5 | Photo folder with per-unit sets and alt-text draft |
| POD-05 | Legal/ops inputs: categorization, eVisitor, tourist tax, cancellation policy, privacy requirements | — | 0.5 | Written summary from owner/accountant; policy text approved |
| POD-06 | DNS/CDN decision: Route53 vs Cloudflare vs cPanel flattening; staging hostname; ACM plan | — | 0.5 | Decision recorded; staging hostname chosen |
| POD-07 | Brand/design direction: logo cleanup, palette, typography, references | POD-04 | 0.5 | Moodboard + tokens approved |

**Exit:** no open questions blocking the build; all content/pricing facts available.

---

## Milestone M1 — Foundation (3–4 days)

| ID | Task | Depends | Est. | Done when |
|---|---|---|---|---|
| POD-10 | Create `podinario` repo: Astro + TypeScript + Tailwind, lint, formatting, test setup | POD-06 | 0.5 | `npm run build`, type-check, tests pass locally |
| POD-11 | Design system and layouts: header, footer, navigation, buttons, cards, prose styles, SR/EN switcher | POD-07, POD-10 | 1.0 | Static pages render at 360/390/768/1280 px with no overflow |
| POD-12 | AWS foundation: S3 site + media buckets, CloudFront (staging), ACM, DNS record, OAC | POD-06 | 1.0 | Staging URL serves the site over HTTPS |
| POD-13 | CI/CD: GitHub Actions build/deploy, CloudFront invalidation, env secrets, budget alert | POD-12 | 0.5 | Push to `main` deploys staging automatically |
| POD-14 | Analytics + consent + GSC: GA4 or Plausible, consent banner, Search Console verification | POD-12 | 0.5 | Consent respected; test event visible; GSC verified |
| POD-15 | Base SEO: `robots.txt`, sitemap generation, canonical/hreflang helpers, OG/head component, 404 | POD-10, POD-11 | 0.5 | Every page has unique title/description/OG; staging is `noindex` |

**Exit:** a deployable skeleton with design, SEO plumbing and analytics.

---

## Milestone M2 — Public site and SEO (5–7 days)

| ID | Task | Depends | Est. | Done when |
|---|---|---|---|---|
| POD-20 | Home: positioning, trust signals (rating, years, reviews), units preview, guide highlights, CTA | POD-11 | 1.0 | LCP < 2.5 s on mobile; CTA links to booking |
| POD-21 | Units list and detail: gallery, amenities, capacity, price table by season, map, availability calendar, booking CTA | POD-03, POD-11 | 1.5 | All units have complete content; price math matches data sheet |
| POD-22 | Gallery page with categories, lightbox, lazy loading, alt text | POD-04 | 0.5 | Images optimized; no layout shift; keyboard accessible |
| POD-23 | Guide hub `/sokobanja` with internal links to all clusters | POD-11 | 0.5 | Hub links to news, routes, POIs, attractions |
| POD-24 | News: list + article layout, MDX collection, RSS, dates, author, share image | POD-11 | 0.5 | 3 existing posts migrated; RSS valid |
| POD-25 | Walking and cycling routes: list, detail, map, elevation, GPX download | POD-11 | 1.0 | 3 routes live with verified GPS data and GPX |
| POD-26 | POI directory: bars/cafes/clubs/restaurants, filters, map, hours, verified date | POD-11 | 1.0 | 15+ POIs live; mobile filters usable |
| POD-27 | Attraction pages: Ripaljka, Ozren, Rtanj, Aqua Park, Šest Kace, Sokograd, Vrmdža | POD-11 | 1.0 | Each has unique copy, photos, map, internal links |
| POD-28 | About, contact, FAQ, terms, privacy, cookie page | POD-05, POD-11 | 0.5 | Legal text approved; contact form tested |
| POD-29 | Structured data: Organization, LodgingBusiness/Apartment, BreadcrumbList, Article, TouristAttraction, POI types, FAQ | POD-20–27 | 0.5 | Rich Results Test passes; no self-serving ratings |
| POD-30 | English mirror: translated pages, hreflang, language switcher persistence | POD-20–28 | 1.0 | No mixed-language pages; hreflang reciprocal |
| POD-31 | Performance and accessibility pass: Lighthouse mobile, contrast, focus, semantic headings | POD-20–30 | 0.5 | Scores: Perf ≥ 90, A11y ≥ 95 on key pages |

**Exit:** full public site with real content and validated SEO, no booking backend yet.

---

## Milestone M3 — Booking backend (5–7 days)

| ID | Task | Depends | Est. | Done when |
|---|---|---|---|---|
| POD-40 | DynamoDB table + repositories (units, rates, blocks, bookings, audit, users), local setup and seed | POD-12 | 1.0 | Integration tests pass against local DynamoDB |
| POD-41 | Availability + quote API: date range, guests, price calc, min stay, blocked dates | POD-40 | 1.0 | Unit tests cover overlaps, boundaries, seasons, fees |
| POD-42 | Booking request API + SES emails (guest confirmation, owner notification) with validation and rate limit | POD-41 | 1.0 | End-to-end request in staging; emails received; no duplicates |
| POD-43 | Auth and roles (admin/owner), JWT refresh pattern, admin guard | POD-40 | 0.5 | Protected routes reject non-admins; tests |
| POD-44 | Booking UI: search widget, results, calendar, form, success/error states | POD-41 | 1.5 | Mobile full flow completes in < 2 min; validation messages clear |
| POD-45 | iCal import/export + scheduled sync and manual "sync now" | POD-40 | 1.0 | Real Booking/Airbnb feed imported; export parses in a calendar app |
| POD-46 | Confirm/decline/cancel transitions with timestamps, audit events, double-booking guard | POD-42 | 0.5 | Concurrent confirmations cannot overlap; tests pass |

**Exit:** a guest can request dates and the owner can manage the request safely.

---

## Milestone M4 — Admin (4–6 days)

| ID | Task | Depends | Est. | Done when |
|---|---|---|---|---|
| POD-50 | Admin shell (Studio-style sidebar, mobile nav), login, session handling | POD-43 | 1.0 | Login/logout works on mobile; no layout overflow |
| POD-51 | Units and rates: edit unit data, seasons, min stay, fees, blackout blocks | POD-40 | 1.0 | Price changes reflect on public site after save |
| POD-52 | Bookings inbox + calendar: filters, statuses, notes, guest contact, cancellation time | POD-46 | 1.0 | Owner can process a request without database access |
| POD-53 | Media: upload, cover selection, ordering, alt text, delete | POD-12 | 0.5 | Uploaded photo appears optimized on the site |
| POD-54 | Settings: contact info, policies, iCal URLs, email templates | POD-42 | 0.5 | Settings persist; test email renders |
| POD-55 | Content editing decision: MDX workflow now, Git CMS later (spike) | POD-24–26 | 0.5 | Decision documented; if CMS, owner can edit a draft |
| POD-56 | Admin audit + backup check: PITR, export, restore drill | POD-40 | 0.5 | Restore tested once; audit shows actor/time |

**Exit:** day-to-day operations no longer require a developer.

---

## Milestone M5 — Migration and launch (2–3 days)

| ID | Task | Depends | Est. | Done when |
|---|---|---|---|---|
| POD-60 | 301 map for every old URL (pages, posts, hotel-*, category, author, uploads) | POD-02, POD-21–27 | 0.5 | Automated test: old URL → one 301 → 200 |
| POD-61 | Content parity: migrate/rewrite 3 posts + core page copy; verify photos and links | POD-24, POD-27 | 1.0 | No important old content lost; no broken internal links |
| POD-62 | Pre-launch SEO QA: crawl staging, titles/descriptions, canonicals, schema, sitemap, hreflang, 404s | POD-29, POD-30 | 0.5 | Crawl report clean; issues fixed |
| POD-63 | Google Business Profile and citations: NAP, category, hours, photos, booking link, review request | POD-05 | 0.5 | GBP updated; 5+ citations consistent |
| POD-64 | Backlink/outreach starter: tourism org, local partners, Booking/Airbnb links, 5 targets contacted | POD-63 | 0.5 | Outreach list and first messages sent |
| POD-65 | Cutover runbook: TTL lowered, backup, deploy, redirects, monitoring, rollback | POD-60–64 | 0.5 | Launch executed; smoke tests pass; rollback documented |
| POD-66 | Monitoring: uptime, 5xx alarm, budget alert, GSC coverage check | POD-65 | 0.5 | Alerts reach email; 24 h check completed |

**Exit:** live on `podinario.rs`, old URLs redirect, monitoring active.

---

## Milestone M6 — Post-launch (ongoing)

| ID | Task | Depends | Est. | Done when |
|---|---|---|---|---|
| POD-70 | 30-day SEO review: coverage, queries, CTR, rankings, fixes | POD-65 | 0.5 | Report + prioritized fixes |
| POD-71 | Booking funnel review: drop-off events, form friction, mobile usability | POD-44 | 0.5 | Conversion improvements shipped |
| POD-72 | Payments/deposits spike: local PSP options, fees, integration plan | POD-65 | 1.0 | Decision document; no code until approved |
| POD-73 | Reviews/newsletter/promotions: request flow, seasonal offers | POD-63 | 1.0 | First campaign sent; review requests tracked |
| POD-74 | Content cadence: 2–4 posts/month, seasonal updates, route/POI verification | POD-65 | ongoing | Editorial calendar maintained |
| POD-75 | 60/90-day review and v2 roadmap (multi-property, CMS, languages) | POD-70 | 0.5 | Roadmap approved |

---

## Suggested first two weeks

1. **Days 1–2:** POD-01, POD-02, POD-03, POD-06.
2. **Day 3:** POD-07, POD-04, POD-05.
3. **Days 4–6:** POD-10, POD-11, POD-12.
4. **Days 7–8:** POD-13, POD-14, POD-15.
5. **Days 9–10:** POD-20, POD-21 start; POD-40 in parallel.

## Critical path

`POD-06 → POD-12 → POD-40 → POD-41/42 → POD-44/46 → POD-52 → POD-60 → POD-65`

Content work (POD-24–27) can run in parallel but must finish before POD-62.

## Definition of done (project)

- All M0–M5 tickets closed with acceptance criteria met.
- No redirect chains; old URLs resolve to the right new pages.
- Booking request flow verified in production with real emails.
- Lighthouse mobile ≥ 90 performance, ≥ 95 accessibility on home, unit, guide.
- GSC, analytics, GBP, backups, alarms and budget alert all active.
- Owner can manage bookings, prices and photos without developer help.
- Runbook and documentation committed; WordPress backup retained.
