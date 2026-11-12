# Podinario — Sokobanja Apartments & Local Guide

Private project repository for the new **Podinario Sokobanja** web application:
direct apartment booking, photo gallery, local news, walking and cycling routes,
and a curated guide to bars, cafes and attractions in Sokobanja.

**Current site:** https://podinario.rs (WordPress — to be replaced)  
**Planned domain:** https://podinario.rs (same domain, with 301 redirects)  
**Staging preview:** https://d1haypedkb7pws.cloudfront.net  
**Status:** M1 foundation live; M2 content in progress (galleries + Sokobanja guide)

## Why this repository exists

The existing WordPress site has the domain history, reviews and photos, but no
booking engine, no English version, weak URLs (`/index.php/...`) and thin local
content. This project replaces it with an SEO-first static site plus a small
serverless booking API, using the same AWS patterns as NailsAv.

Read first:

- [Project plan](docs/plan/PLAN.md)
- [Task breakdown](docs/plan/TASKS.md)
- [Project status](docs/STATUS.md)
- [Discovery index](docs/discovery/README.md) — five units, prices, photos, SEO baseline

## What is built (M1 + early M2)

- Astro 7 + TypeScript + Tailwind 4 static site, 17 pages generated.
- Design system: warm cream/forest palette, Fraunces + Inter, responsive header and
  footer, accessible focus states.
- Home page: hero, trust stats, five unit cards, about section, Sokobanja guide
  teasers, direct-contact section.
- `/smestaj` list and five unit pages (`/smestaj/apartman-1|2|4|5|studio`) with
  prices, capacity, amenities, photo galleries with a keyboard-accessible lightbox
  and `Apartment` structured data.
- `/galerija`: shared yard, trampoline and parking photos, plus links to every unit
  gallery.
- `/sokobanja` guide hub and seven attraction pages (Ripaljka, Ozren, Rtanj,
  Sokograd, Vrmdža, Akva park, Šest Kace) with `TouristAttraction` and breadcrumb
  structured data.
- SEO plumbing: per-page titles/descriptions, canonical URLs, Open Graph/Twitter,
  `LodgingBusiness` + `WebSite` JSON-LD, `robots.txt`, sitemap, 404 page.
- Self-hosted variable fonts and optimized images (Astro image pipeline), 51 curated
  photos imported from the old site with EXIF/GPS stripped.
- GitHub Actions CI and staging deploy to S3 + CloudFront through OIDC.

Not yet built: booking API and calendars (M3), admin panel (M4), EN version, routes,
POI directory, news, redirects and analytics/consent (M2/M5).

## Repository layout

```text
src/
  assets/        photos used by the prototype
  components/    header, footer, buttons, cards, icons, gallery/lightbox
  data/          units, unit galleries and Sokobanja attractions
  layouts/       base layout with SEO/head/JSON-LD
  lib/           site constants and schema builders
  pages/         home, /smestaj, unit pages, /galerija, /sokobanja, 404
  styles/        Tailwind theme and base styles
docs/
  plan/          project plan and ticket breakdown
  discovery/     M0 outputs: SEO baseline, keywords, assets, decisions
    data/        raw crawl, price/unit data, images and keyword data
tools/           reproducible discovery scripts (Node.js)
public/          favicon, robots.txt, default OG image
```

## Local development

Requires Node.js 22+ (Astro 7 requires Node ≥ 22.23).

```bash
npm install
npm run dev        # http://localhost:4321
npm run check      # Astro + TypeScript diagnostics
npm run build      # static build to dist/
npm run preview    # preview the production build
```

## Discovery scripts

These read the public WordPress site and do not modify it.

```bash
node tools/baseline-crawl.mjs     # crawl sitemap, pages, redirects, SEO tags
node tools/photo-audit.mjs        # image inventory, dimensions and weight
node tools/keyword-research.mjs   # Google/Bing autocomplete seeds
node tools/dns-check.mjs          # DNS records for the domain decision
```

Outputs are written to `docs/discovery/data/`.

## Architecture

- **Public site:** Astro + TypeScript + Tailwind, static HTML for SEO.
- **Interactive parts (M2/M3):** React islands for availability search and calendars.
- **Backend (M3):** Serverless Framework + TypeScript + DynamoDB + SES + S3, same
  patterns as NailsAv but a separate stack and repository.
- **Delivery (M1/M5):** S3 + CloudFront + ACM; DNS decision in
  [technical decisions](docs/discovery/04-technical-decisions.md).
- **Content:** MDX/JSON in Git for news, routes and POIs; booking data in DynamoDB.
- **Availability:** each unit has its own calendar; the owner can close any date
  range (owner stay, maintenance, offline), like Booking.com.

## Rules

- Never shut the old site down without 301 redirects for every URL.
- Never publish presigned S3 URLs on public pages; media goes through CloudFront.
- Do not add self-serving review markup or fake structured data.
- Keep `nailsav.podinario.rs` independent — separate product, separate stack.
- Prices are per apartment per night and fixed for the season until seasonal rates
  are introduced.
