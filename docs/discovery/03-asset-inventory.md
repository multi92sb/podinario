# Visual asset inventory — Podinario

**Date:** 10 Nov 2026  
**Data:** [`data/images.json`](data/images.json) (70 unique images, measured 10 Nov 2026)  
**Reproduce:** `node tools/photo-audit.mjs`

The current site has a usable photo base, especially for Apartments 1, 5 and Studio,
but the assets are inconsistent in naming, size and quality. This document separates
what can be reused from what must be reshot or re-exported.

---

## 1. Summary

| Metric | Value |
|---|---:|
| Unique local images | **70** |
| Total size | **14.5 MB** |
| Non-descriptive camera/phone filenames (`viber_image_*`, `IMG_*`) | **32** |
| Images not auto-classified by filename | **42** |
| Below 1000 px wide | **14** |
| Phone portrait 1536×2048 | **12** |
| Camera photos 2560×1920 | **8** |
| Largest file | **964 KB** (PNG screenshot) |
| Images on the apartments page | **57** |
| Brand logo display size | 261×87 |

All images are served from `https://podinario.rs/images/` (not the WordPress uploads
folder), which is useful: old media URLs can be preserved or redirected cleanly.

---

## 2. Photos by area

Counts below reflect the gallery order on `/index.php/privatan-smestaj/`, not just
filenames, because many files are unnamed.

| Area | Count in carousel | What exists | State |
|---|---:|---|---|
| Apartment 4 | 11 | 10 interiors (older Viber + `apartman4__*`) + shared trampoline | 1024×768, usable; no terrace photo |
| Apartment 2 | 15 | Living room, hallway, 2 bedrooms, tea kitchen, bathroom, terrace, yard + 6 photos from 2026 | Mixed; newer photos need selection/compression |
| Apartment 1 | 10 | Living room ×3, kitchen, dining, bedroom, bathroom, house + 2024 photo | Good coverage; no terrace or second bedroom |
| Apartment 5 | 9 | Kitchen/dining, living room ×2, 2 bedrooms, bathroom, yard | Coherent 2023 camera set (2560×1920) |
| Studio | 12 | Room, kitchenette, dining nook, terrace | Most complete recent set (2025); no bathroom |
| Shared exterior | 5 | Yard ×3, house, trampoline | Repeated across unit carousels |
| Attractions | 6 | Rtanj ×3, Aqua Park ×2, Šest Kace ×1 | Mostly 720–800 px wide; too small for heroes |
| Brand | 1 | Logo (cropped) | Low resolution for modern displays and app icons |

The page advertises **five units**: AP4 (50 €), AP2 (40 €), AP1 (40 €), AP5 (40 €)
and Studio (30 €), per night as published. Pricing is expressed as heading text
("40e/noćenju") inside the gallery — a conversion and SEO problem, not only a photo
problem. Full details: [unit catalog](07-unit-catalog.md).

---

## 3. Problems to fix before launch

### 3.1 Naming

32 files are named `viber_image_*` or `IMG_*`; the rest of the hard-to-classify
files are screenshots, social icons and the hash-named logo. Search engines and
humans cannot tell what they show, and the CMS cannot group them.

Proposed convention:

```text
ap1-living-room-01.jpg
ap1-kitchen-01.jpg
ap1-bedroom-01.jpg
ap1-bathroom-01.jpg
ap1-terrace-01.jpg
ap2-...
shared-yard-01.jpg
sokobanja-ripaljka-01.jpg
```

### 3.2 Size and weight

- 14 images are below 1000 px wide; several 300 px thumbnails are used as content.
- 12 phone photos are 1536×2048 and up to 629 KB.
- One PNG screenshot is 964 KB.
- The apartments page loads 57 images in one view.

Targets:

| Use | Long edge | Format | Budget |
|---|---:|---|---:|
| Hero / cover | 2000 px | AVIF, WebP fallback | ≤ 250 KB |
| Gallery | 1600 px | AVIF, WebP fallback | ≤ 150 KB |
| Thumbnail | 480 px | AVIF/WebP | ≤ 40 KB |
| Open Graph image | 1200×630 | JPEG/WebP | ≤ 200 KB |

Strip EXIF GPS before publishing; keep originals in a private archive.

### 3.3 Duplicates and context

The same yard photo appears under AP1, AP2 and AP5; the trampoline appears under
AP4, AP2 and AP5. Pick one shared "exterior" set and remove duplicates from unit
galleries; otherwise every unit looks the same and guests cannot compare.

### 3.4 Alt text

Alt text currently repeats the filename (`apartman4__kuhinja`) or is missing
(15 images site-wide). Write descriptive Serbian alt text, for example:

- `Apartman 1 — dnevna soba sa trosedom i TV-om`
- `Apartman 2 — terasa sa stolom i pogledom na dvorište`
- `Dvorište Podinario — mesto za roštilj i sedenje`

English pages get English alt text, not the Serbian string.

### 3.5 Missing shots

Unit-specific gaps (from the live carousels):

| Unit | Missing |
|---|---|
| Apartment 4 | Terrace, size data, entrance, parking |
| Apartment 2 | Clear second-bedroom photo, dining area, better kitchen shot |
| Apartment 1 | Terrace, second bedroom, entrance/parking |
| Apartment 5 | Terrace, entrance/exterior |
| Studio | Bathroom, entrance/exterior, parking |

For each unit, shoot or select:

1. Entrance and building from the street (orientation).
2. Parking spot (guests search for it explicitly).
3. Living room from two angles.
4. Kitchen with appliances visible.
5. Every bedroom (beds made, curtains open, daylight).
6. Bathroom (shower, sink, towels).
7. Terrace/balcony with a real view.
8. Air conditioning, TV, Wi-Fi router, coffee/tea station (amenities proof).
9. Detail/host touch (welcome basket, local product).
10. Yard, barbecue, playground and trampoline as shared facilities.
11. One winter/off-season photo to avoid a summer-only impression.
12. Surroundings: 5–10 minute walk to the promenade/Aqua Park.

Aim for **12–20 final photos per unit**, plus 8–10 shared/exterior and 10–15 local
guide photos.

### 3.6 Rights and privacy

- Confirm the family owns or has permission for every photo.
- Do not publish recognisable guests without written consent.
- Avoid photos with personal documents, car plates or children's faces.
- Keep a simple `CREDITS.md` or spreadsheet for photographer/source/licence.

---

## 4. What to keep, what to reshoot

| Asset | Decision |
|---|---|
| Apartment 5 camera photos (2560×1920) | **Keep** — best raw material; re-export and rename |
| Studio 2025 phone photos + AP2 2026 phone photos | **Select the best 10–12 per unit**; discard duplicates and blurry frames |
| AP1 1024×768 WebP set | **Keep**, but reshoot the terrace and second bedroom |
| AP4 1024×768 set | **Keep for now**, plan a reshoot for consistency |
| Yard/trampoline | Keep one shared set; reshoot on a sunny day if possible |
| Rtanj/Aqua Park/Šest Kace | Keep as supporting content; replace heroes with larger images |
| Logo | **Redraw/re-export** as SVG + 512/1024 PNG; current raster is too small |
| 300 px thumbnails | Do not use as content images |
| 964 KB screenshot | Replace with a proper 16:9 image or delete |

---

## 5. Suggested shooting list (one session)

If a photographer is available, one good day covers most needs:

- Morning: interiors with daylight, beds made, no clutter, wide + detail shots.
- Midday: exterior, entrance, parking, yard, playground.
- Late afternoon: terrace and surroundings in warm light.
- Include the host in one authentic photo (optional, builds trust).
- Capture vertical crops for Instagram/TikTok at the same time.

Deliverables: 60–100 originals, then a curated set of ~50 published images.

---

## 6. Implementation in the new site

- Upload originals to a private S3 archive; publish only optimized variants.
- Astro image pipeline generates AVIF/WebP + `srcset` at build time.
- Store `alt`, `caption`, `credit`, `unit`, `room`, `order` and `isCover` as metadata.
- Cover image per unit and per guide page; no random first image.
- Gallery supports keyboard navigation and does not block LCP (lazy load below fold).
- Serve through CloudFront `/media/*`; never expose presigned S3 URLs.
