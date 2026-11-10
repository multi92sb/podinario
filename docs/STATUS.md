# Project status

**Updated:** 10 Nov 2026  
**Current milestone:** M1 — foundation (partly done)  
**Live site:** https://podinario.rs (old WordPress still running)

---

## Milestones

| Milestone | Status | Notes |
|---|---|---|
| M0 Discovery | **Mostly done** | Baseline, keyword map, photo audit, DNS decision and unit catalog complete; Search Console/GA baseline still blocked |
| M1 Foundation | **In progress** | App scaffold, design system, SEO plumbing and CI done; AWS deploy and analytics blocked on access |
| M2 Public site + content | **Early start** | Home, unit list and five unit pages built; guide, routes, POIs and EN remain |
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
| POD-20 Home | **Done (early)** | Real copy, five units, trust stats, contact |
| POD-21 Units list/detail | **Partial** | One cover image per unit; galleries, availability calendar and booking CTA still to come |

---

## Verified

- `npm run check`: 0 errors, 0 warnings.
- `npm run build`: 8 static pages, sitemap generated.
- Lighthouse mobile on **staging (CloudFront)**: **performance 99, accessibility 100,
  best practices 100, SEO 100**; LCP 1.8 s, CLS 0.
- CI and staging deploy pass on `main`; the deploy runs through GitHub OIDC without
  long-lived AWS keys.
- No console errors on home or unit pages.
- No horizontal overflow at 390 px; mobile menu opens and closes on outside click /
  Escape.
- Images are served optimized by Astro (WebP, responsive `srcset`).

## Next

1. Owner access: AWS + DNS, Search Console/GA, Google Business Profile.
2. M1 remaining: deploy staging to S3/CloudFront, consent + analytics.
3. M2: galleries, Sokobanja guide pages, EN version.
4. M3: booking API with per-unit availability and owner closures.
