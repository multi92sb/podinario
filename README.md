# Podinario — Sokobanja Apartments & Local Guide

Private project repository for the new **Podinario Sokobanja** web application:
direct apartment booking, photo gallery, local news, walking and cycling routes,
and a curated guide to bars, cafes and attractions in Sokobanja.

**Current site:** https://podinario.rs (WordPress — to be replaced)  
**Planned domain:** https://podinario.rs (same domain, with 301 redirects)  
**Status:** Milestone M0 — discovery and SEO baseline

## Why this repository exists

The existing WordPress site has the domain history, reviews and photos, but no
booking engine, no English version, weak URLs (`/index.php/...`) and thin local
content. This project replaces it with an SEO-first static site plus a small
serverless booking API, using the same AWS patterns as NailsAv.

Read first:

- [Project plan](docs/plan/PLAN.md)
- [Task breakdown](docs/plan/TASKS.md)
- [Discovery index](docs/discovery/README.md)

## Repository layout

```text
docs/
  plan/          project plan and ticket breakdown
  discovery/     M0 outputs: SEO baseline, keywords, assets, decisions
    data/        raw crawl and keyword data (generated)
tools/           reproducible discovery scripts (Node.js)
```

## Discovery scripts

Requires Node.js 20+ (uses the built-in `fetch`).

```bash
node tools/baseline-crawl.mjs     # crawl sitemap, pages, redirects, SEO tags
node tools/photo-audit.mjs        # image inventory, dimensions and weight
node tools/keyword-research.mjs   # Google/Bing autocomplete seeds
```

Outputs are written to `docs/discovery/data/`. The scripts only read public
pages; they do not modify the live site.

## Architecture (decided in M0)

- **Public site:** Astro + TypeScript + Tailwind, static HTML for SEO.
- **Interactive parts:** React islands for availability search and calendars.
- **Backend:** Serverless Framework + TypeScript + DynamoDB + SES + S3, same
  patterns as NailsAv but a separate stack and repository.
- **Delivery:** S3 + CloudFront + ACM, existing DNS provider reviewed in
  [technical decisions](docs/discovery/04-technical-decisions.md).
- **Content:** MDX/JSON in Git for news, routes and POIs; booking data in DynamoDB.

## Rules

- Never shut the old site down without 301 redirects for every URL.
- Never publish presigned S3 URLs on public pages; media goes through CloudFront.
- Do not add self-serving review markup or fake structured data.
- Keep `nailsav.podinario.rs` independent — separate product, separate stack.

## Local development

Application scaffolding starts in M1. Until then this repository contains only
documentation and discovery tooling; no build step is required.
