# Open questions — inputs needed from the owner

**Date:** 10 Nov 2026  
These are the facts the build cannot invent. Each item includes why it matters and
a sensible default when the owner has no strong preference.

---

## Resolved from the published page (10 Nov 2026)

The live page already answers part of the inventory:

| Unit | Size | Capacity | Price/night | Photos |
|---|---:|---:|---:|---:|
| Apartman 4 | not stated | 4 + 1 | 50 € | 11 |
| Apartman 2 | 70 m² | 6 + 1 | 40 € | 15 |
| Apartman 1 | 70 m² | 6 + 1 | 40 € | 10 |
| Apartman 5 | 40 m² | 4 | 40 € | 9 |
| Studio | 30 m² | 3 | 30 € | 12 |

All units: Wi-Fi, terrace, secured parking. Photo mapping is verified and recorded
in [the unit catalog](07-unit-catalog.md). Prices are read as **per apartment per
night**; seasonality and fees are not published.

---

## A. Units and pricing

| # | Question | Why it matters | Default if unanswered |
|---:|---|---|---|
| A1 | Confirm the five units and that there is no Apartment 3 (numbering jumps from 2 to 4) | URLs, calendar, availability | Five units: AP1, AP2, AP4, AP5, Studio |
| A2 | Confirm public names ("Apartman 1", "Studio") and whether AP numbers must be kept | Titles, booking emails | Keep current names; slugs `apartman-1/-2/-4/-5/studio` |
| A3 | Bed configuration per unit: how many double/single/sofa beds, and bathroom type? | Filters, schema, guest expectations | Infer from photos; confirm later |
| A4 | Apartment 4 size in m², floor and entrance? | Comparison and trust | Omit size if unknown |
| A5 | Is the price **per unit per night** or **per person**? The page only says `50e/noćenju` | Pricing engine correctness | Per unit per night |
| A6 | Price list by season (winter/spring/summer/autumn, holidays, minimum stay) | Quotes and offers | Use published prices as low season; confirm summer |
| A7 | Cleaning fee, tourist tax, deposit, pet fee, extra-bed fee? | Total price transparency | No cleaning fee; tourist tax per person/night |
| A8 | Discounts for 7+ nights or repeat guests? | Offers and loyalty | None in v1 |
| A9 | Full amenity list per unit: AC, TV, kitchen equipment, BBQ, playground, trampoline, laundry, pets, smoking? | Filters and schema | List only what exists; page confirms Wi-Fi, terrace, parking |
| A10 | Check-in/out times and self check-in? | Confirmation email, policies | 14:00 / 10:00, host welcome |
| A11 | Is Apartment 4 rentable at 50 €, and at which times of year? | Cannot sell what is not bookable | Treat as rentable; confirm seasonality |

## B. Photos and brand

| # | Question | Why it matters | Default |
|---:|---|---|---|
| B1 | Confirm the inferred photo mapping (AP4, AP2, AP1, AP5, Studio) and that the three older Viber photos are AP4 | Correct galleries, no misleading rooms | Use the mapping in the unit catalog |
| B2 | Does the family own all photos? Any recognisable guests? | Copyright and privacy | Replace any uncertain photo |
| B3 | Can we organise one photo session (interiors, exterior, parking, terrace)? | Quality is the main conversion lever | Plan for spring before season |
| B4 | Is there a vector/high-res logo, or should it be redrawn? | Header, favicon, PWA icons | Redraw simple wordmark |
| B5 | Keep the "Podinario" quiz? | Brand differentiator, repeat visits | Keep as a later feature, not MVP |
| B6 | Preferred colours/tone (current site is red/white; NailsAv uses Atelier palette)? | Design direction | Warm neutral base + one accent |

## C. Booking and operations

| # | Question | Why it matters | Default |
|---:|---|---|---|
| C1 | Where do bookings come from today: Booking.com, Airbnb, phone, Instagram, walk-ins? | Channel strategy, iCal sources | Booking.com primary |
| C2 | Are Booking/Airbnb iCal export URLs available? Who maintains calendars? | Double-booking prevention | Owner sends URLs; admin syncs |
| C3 | Cancellation policy and deposit rules? | Legal text and booking flow | Free cancellation up to 7 days before |
| C4 | eVisitor registration: who does it, and within what deadline? | Legal compliance | Owner registers within 24 h of check-in |
| C5 | Is the accommodation categorised (stars/category)? | Trust badge and schema | Display only if documented |
| C6 | Tourist tax amount and how it is charged? | Correct total price | Per person per night, per municipality |
| C7 | Payment on arrival: cash, card, bank transfer? Invoice needed? | Checkout instructions | Cash/card on arrival |
| C8 | Who answers inquiries, and how fast? | Response time expectation shown to guests | Owner within 24 h |
| C9 | House rules: pets, parties, smoking, quiet hours? | Policies and filtering | No parties, pets on request |
| C10 | Do you want online payments/deposits in v1? | Scope and PSP integration | **No** — request-to-book first |

## D. Access and accounts

| # | Question | Why it matters | Default |
|---:|---|---|---|
| D1 | Registrar and cPanel access (or authorisation to change nameservers)? | CloudFront/HTTPS setup | Needed before M1 |
| D2 | Search Console + GA4 access via the existing Site Kit account? | Real keyword/traffic baseline | Required for POD-01 completion |
| D3 | Google Tag Manager access? | Consent and event tracking | Required for booking funnel events |
| D4 | Google Business Profile owner access? | Local pack, reviews, photos | Required for local SEO |
| D5 | Booking.com / Airbnb extranet access? | Content parity, iCal, review count | Owner exports data; no password sharing |
| D6 | Domain email addresses needed (`info@`, `rezervacije@`)? | Sender and contact pages | `rezervacije@podinario.rs` |

## E. Content and local knowledge

| # | Question | Why it matters | Default |
|---:|---|---|---|
| E1 | Who provides/validates restaurant, bar, cafe and club data (names, hours, seasonality)? | Accuracy and trust | Owner + local checks; date every entry |
| E2 | Source for events/manifestations (tourism organisation, municipality)? | News calendar | Link to official source, verify before publishing |
| E3 | Who reviews the English translation? | Quality and SEO | Milos reviews; professional check later |
| E4 | Are there local partners (Aqua Park, restaurants, bike rental) open to links/cross-promotion? | Backlinks and guest value | List 5 candidates |
| E5 | Any guest stories/testimonials we can publish? | Trust content | Use Booking reviews as quotes only with permission |
| E6 | Which routes do you personally recommend? | Authentic guide content | Start with Ozren, Ripaljka, Sokograd, Vrmdža |

## F. Commercial and timeline

| # | Question | Why it matters | Default |
|---:|---|---|---|
| F1 | Target launch date (before which season)? | Scope and priority | Before the summer season |
| F2 | Budget for photos, logo and paid tools? | Quality and keyword data | Photo session + $25–50/month tools max |
| F3 | Is direct booking the main goal, or brand/visibility? | Feature priority | Direct bookings first |
| F4 | Any plan to add other apartments/owners? | Data model and IA | Single owner in v1 |
| F5 | Do you want a mobile app later? | PWA groundwork | Web + PWA only for now |

---

## Fastest unblocking set

If only five answers are possible this week, ask for:

1. **A5/A6/A11** — per-unit vs per-person pricing, seasons, AP4 availability.
2. **B1/B3** — confirm photo mapping and plan a shooting day.
3. **C2** — Booking/Airbnb iCal URLs.
4. **D1/D2/D4** — DNS, Search Console, Google Business Profile.
5. **F1** — launch deadline.
