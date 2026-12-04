# Project status

**Updated:** 1 Dec 2026  
**Current milestone:** M6 — post-launch (analytics and Search Console live)  
**Live site:** https://podinario.rs (new Astro site; old WordPress kept as rollback)

---

## Milestones

| Milestone | Status | Notes |
|---|---|---|
| M0 Discovery | **Mostly done** | Baseline, keyword map, photo audit, DNS decision and unit catalog complete; Search Console/GA baseline still blocked |
| M1 Foundation | **Done for staging** | App scaffold, design system, SEO plumbing, CI and staging deploy done; analytics and production DNS remain |
| M2 Public site + content | **In progress** | Home, units, unit galleries, gallery page and the Sokobanja guide with seven attraction pages done; routes, POIs, news and EN remain |
| M3 Booking backend | **Done for v1** | Availability, request API, emails, transactional confirm, owner closures, admin calendar, iCal export and Booking.com import live; rates/settings editing remain in M4 |
| M4 Admin | **Partial** | Login, booking inbox, approve/decline/cancel and closure calendar done; units/rates, media and settings remain |
| M5 Migration + launch | **Live** | `podinario.rs` serves the new site via CloudFront + Route53; 301 map verified, full booking flow tested in production, mail preserved (MX → mail.podinario.rs). Remaining: point the five Booking connections at the production feed URLs |
| M6 Post-launch | **In progress** | First-party analytics and Search Console live in the admin panel; content/backlink plan next |

---

## M1 task board

| Task | Status | Evidence / note |
|---|---|---|
| POD-10 Repo scaffold (Astro + TS + Tailwind) | **Done** | `package.json`, `astro.config.mjs`, `src/` |
| POD-11 Design system and layouts | **Done** | Tokens, header, footer, buttons, cards, responsive checks at 390/714/1440 px |
| POD-12 AWS foundation (S3, CloudFront, ACM, DNS) | **Partial** | Staging is live on CloudFront (`d1haypedkb7pws.cloudfront.net`); production domain/DNS and ACM still pending — see [staging](deploy/staging.md) |
| POD-13 CI/CD | **Partial** | CI and staging deploy run on every push to `main` (S3 + CloudFront invalidation); production deploy waits for DNS/ACM. The GitHub OIDC role uses the immutable-subject format for new repositories. |
| POD-14 Analytics, consent, GSC | **Done** | First-party analytics and Search Console live in admin; no cookies, no personal data |
| POD-15 Base SEO | **Done** | Titles, descriptions, canonicals, OG/Twitter, JSON-LD, sitemap, robots, 404 |
| POD-20 Home | **Done (early)** | Real copy, five units, trust stats, contact; guide cards now link to attraction pages |
| POD-21 Units list/detail | **Done** | Galleries, live availability calendar and request form with price estimate |
| POD-22 Gallery page | **Done** | `/galerija` with shared yard set and links to per-unit galleries |
| POD-23 Guide hub | **Done** | `/sokobanja` with seven attraction pages, `TouristAttraction` schema and internal links |

## M3 task board

| Task | Status | Evidence / note |
|---|---|---|
| POD-40 DynamoDB table + repositories | **Done** | `PodinarioBooking-stage`, PITR on, bookings/nights/closures/admin/rate-limit/audit repositories |
| POD-41 Availability + quote | **Done** | `GET /api/availability`; nightly price × nights; blocked dates; unit tests for date boundaries |
| POD-42 Booking request + SES | **Done** | PENDING request, honeypot, rate limit, owner + guest emails, validation tests |
| POD-43 Auth and roles | **Done** | bcrypt admin, 12 h JWT in HttpOnly cookie, API Gateway authorizer, login rate limit |
| POD-44 Booking UI | **Done** | Two-month calendar, range selection, price summary, form, success/error states, mobile layout |
| POD-45 iCal import/export | **Done** | Tokenised export per unit, Booking.com import every 30 min, manual sync in admin, OTA nights kept separate from site bookings/closures |
| POD-46 Confirm/decline/cancel | **Done** | Transactional night blocking, 409 on overlap, audit events, guest status emails |

## M4 task board

| Task | Status | Evidence / note |
|---|---|---|
| POD-50 Admin shell + login | **Done** | `/admin/`, session check, logout, mobile-friendly |
| POD-52 Bookings inbox + calendar | **Partial** | Status filters, approve/decline/cancel, month calendar, owner closures; guest notes on bookings still to come |
| POD-51 Units and rates | Not started | Prices remain in code for now |
| POD-53 Media | Not started | |
| POD-54 Settings | Not started | Policies, fees and email templates |
| POD-55 First-party analytics | **Done** | Cookieless page views, sources, devices, countries and funnel; admin tab „Analitika"; no cookies and no personal data |
| POD-56 Search Console | **Done** | Read-only service account in SSM; top queries, clicks, impressions, CTR and position in the same tab |

---

## Verified

- `npm run check`: 0 errors, 0 warnings.
- `npm run build`: 19 static pages, sitemap generated; `/admin` and `/privatnost` excluded or noindexed as appropriate.
- Lighthouse mobile on **staging (CloudFront)** — all four categories **100** on home, unit, guide and gallery at the time of the M2 release; re-run after the booking UI.
- Booking flow tested on staging through CloudFront:
  - request created (`PENDING`, 3 nights, 150 € for AP4);
  - owner login, session cookie valid;
  - approve blocked exactly the three nights, availability reflected it;
  - cancel freed them;
  - AP5 closure created and deleted;
  - SES `email_sent` logs show MessageIds for guest and owner;
  - iCal export returns `text/calendar`, hides guest data and reflects closures.
- Booking.com import tested on staging:
  - 5 feeds fetched; 2.426 OTA nights written across the five units;
  - second run wrote 0 changes (idempotent);
  - scheduled runs verified in CloudWatch: 0 changes across all five units;
  - Feb 2027 is now blocked on all units (matches Booking closures);
  - Sep 2027 shows AP1, AP2 and AP5 free, AP4 and Studio blocked;
  - no conflicts with site bookings or owner closures;
  - both directions are connected in Booking extranet and show `OK`.
- Production cutover (27 Nov 2026): DNS moved to Route53, apex on CloudFront,
  `www` 301s to apex. Verified live: every page 200, all WordPress 301s, 410 for
  WP infrastructure, custom 404, API health, booking request -> admin approve ->
  availability -> iCal -> cancel (test booking cancelled afterwards), robots,
  sitemap and canonicals. Mail preserved: MX -> `mail.podinario.rs` -> old server.
- Home search reflects the sync: Jul 2027 returns no units; 1–5 Sep 2027 returns
  AP1, AP2 and AP5.
- Unit page with the booking calendar: Lighthouse mobile **100 / 100 / 100 / 100**, LCP 1.3 s, CLS 0.
- Home availability search tested with 10–14 July 2027 and 4 guests: returned four
  units, linked to AP2 with dates and guests prefilled and the booking form ready.
- Home page with the search: Lighthouse mobile **100 / 100 / 100 / 100**, LCP 1.8 s, CLS 0.
- `backend`: `npm test` 38 tests pass (including analytics classification and path helpers); `npm run typecheck` clean.
- First-party analytics verified on staging through CloudFront: `/api/track` answers 204,
  bots and `/api` traffic are dropped, the day's counters and unique visitors are written,
  country resolves from CloudFront (`RS`), and the admin dashboard returns the funnel.
  Test rows were deleted afterwards.
- Search Console integration (1 Dec 2026): Google Cloud project `podinario-analytics`,
  API enabled, service account `podinario-search-console`, key in SSM SecureString at
  `/podinario/search-console/service-account`. The account is a Full user on the
  `https://podinario.rs/` property; the admin panel shows top queries.
- Production release (1 Dec 2026): backend `podinario-booking-prod` and the static site
  deployed. Live checks: home 200 with the tracker, privacy page documents measurement,
  `/api/track` 204, admin analytics returns 3 test page views with Google as a source,
  Search Console returns 15–20 queries, availability still returns 5 units. Test analytics
  rows deleted afterwards. Booking/OTA code untouched.
- Google Business Profile (4 Dec 2026): the listing `Podinario Apartmani` was
  categorised as **Apartment building**, so Google never treated it as accommodation.
  Primary category changed to **Holiday apartment rental** in the owner panel; the
  profile immediately exposed lodging fields (`Hotel details`, `Edit rates`).
  Google then rebuilt the profile's field set and temporarily removed the description
  and attribute rows — the Serbian description, amenities and hours are to be added
  once those fields return.
- Site schema now links to the Maps profile (4 Dec 2026): `hasMap` and `sameAs` carry
  `https://maps.google.com/?cid=17580138435427987775`, and the coordinates match the
  profile pin (`43.6448636, 21.8623719`). Deployed to production; live HTML verified.
- 51 curated photos imported from the old site, resized to 1600 px with EXIF/GPS stripped.
- Gallery lightbox works with mouse and keyboard (arrows, Escape), no console errors.
- No horizontal overflow at 390 px, 1000 px or 1440 px.

## Next

1. Confirm booking policy inputs with the owner: check-in/out times, min stay, fees, tourist tax, deposit, cancellation text, iCal URLs.
2. Finish Booking.com integration operations: first scheduled sync check, conflict review.
3. M2 remaining: walking/cycling routes, POI directory, news, English mirror, FAQ.
4. Production: DNS/ACM, Search Console/GA, Google Business Profile.
5. Harden operations: backend deploy via GitHub Actions, budget alarm, uptime check.
