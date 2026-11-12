# Project status

**Updated:** 12 Nov 2026  
**Current milestone:** M1 — foundation (partly done)  
**Live site:** https://podinario.rs (old WordPress still running)

---

## Milestones

| Milestone | Status | Notes |
|---|---|---|
| M0 Discovery | **Mostly done** | Baseline, keyword map, photo audit, DNS decision and unit catalog complete; Search Console/GA baseline still blocked |
| M1 Foundation | **In progress** | App scaffold, design system, SEO plumbing and CI done; AWS deploy and analytics blocked on access |
| M2 Public site + content | **In progress** | Home, units, unit galleries, gallery page and the Sokobanja guide with seven attraction pages done; routes, POIs, news and EN remain |
| M3 Booking backend | Not started | Needs AWS account access and iCal URLs |
| M4 Admin | Not started | |
| M5 Migration + launch | Not started | 301 map prepared conceptually in the plan |
| M6 Post-launch | Not started | |

---

## M1 task board

| Task | Status | Evidence / note |
|---|---|---|
| POD-10 Repo scaffold (Astro + TS + Tailwind) | **Done** | `package.json`, `astro.config.mjs`, `src/` |
| POD-11 Design system and layouts | **Done** | Tokens, header, footer, buttons, cards, responsive checks at 390/714/1440 px |
| POD-12 AWS foundation (S3, CloudFront, ACM, DNS) | **Partial** | Staging is live on CloudFront (`d1haypedkb7pws.cloudfront.net`); production domain/DNS and ACM still pending — see [staging](deploy/staging.md) |
| POD-13 CI/CD | **Partial** | CI and staging deploy run on every push to `main` (S3 + CloudFront invalidation); production deploy waits for DNS/ACM. The GitHub OIDC role uses the immutable-subject format for new repositories. |
| POD-14 Analytics, consent, GSC | **Blocked** | Site Kit/GTM exist on the old site; access needed |
| POD-15 Base SEO | **Done** | Titles, descriptions, canonicals, OG/Twitter, JSON-LD, sitemap, robots, 404 |
| POD-20 Home | **Done (early)** | Real copy, five units, trust stats, contact; guide cards now link to attraction pages |
| POD-21 Units list/detail | **Partial** | Galleries with lightbox and alt text done; availability calendar and booking CTA still to come |
| POD-22 Gallery page | **Done** | `/galerija` with shared yard set and links to per-unit galleries |
| POD-23 Guide hub | **Done** | `/sokobanja` with seven attraction pages, `TouristAttraction` schema and internal links |

---

## Verified

- `npm run check`: 0 errors, 0 warnings.
- `npm run build`: 17 static pages, sitemap generated.
- Lighthouse mobile on **staging (CloudFront)**:
  - unit page `/smestaj/apartman-4/`: **100 / 100 / 100 / 100**, LCP 1.0 s, CLS 0;
  - guide `/sokobanja/`: performance 100, best practices 100, SEO 100, accessibility 96 before the card-link label fix.
- 51 curated photos imported from the old site, resized to 1600 px with EXIF/GPS stripped.
- Gallery lightbox works with mouse and keyboard (arrows, Escape), no console errors.
- No horizontal overflow at 390 px or 1000 px.
- CI and staging deploy pass on `main`; the deploy runs through GitHub OIDC without
  long-lived AWS keys.
- No console errors on home or unit pages.
- No horizontal overflow at 390 px; mobile menu opens and closes on outside click /
  Escape.
- Images are served optimized by Astro (WebP, responsive `srcset`).

## Next

1. M2 remaining: walking/cycling routes, POI directory (bars, cafes, restaurants), news, English mirror, FAQ/legal pages.
2. Owner access: DNS, Search Console/GA, Google Business Profile.
3. M3: booking API with per-unit availability and owner closures.
4. M1 remaining: production domain/DNS/ACM, consent + analytics.
