# Unit data sheet — fill-in template

Copy this into the owner's document or edit
[`data/unit-data-template.csv`](data/unit-data-template.csv). Every row is one
rentable unit. The example row is fictional — replace it.

Facts already published on the site — five units, prices, capacities and photo
mapping — are recorded in [the unit catalog](07-unit-catalog.md) and
[`data/units.csv`](data/units.csv). Use this template for what is not published:
bed configuration, fees, seasons and policies.

| Field | Meaning | Example |
|---|---|---|
| `unit_id` | Internal ID, never changes | `ap1` |
| `slug` | URL slug | `apartman-1` |
| `name_sr` / `name_en` | Public names | `Apartman 1` / `Apartment 1` |
| `capacity_adults` / `capacity_children` | Max adults / children | `4` / `1` |
| `total_guests` | Max guests including children | `5` |
| `bedrooms` / `beds` | Bedrooms / bed setup | `2` / `1 double, 2 single` |
| `size_m2` | Interior size | `45` |
| `floor` | Floor / entrance | `1` / `separate` |
| `terrace` | Terrace/balcony | `yes, 8 m²` |
| `amenities` | Semicolon-separated | `AC;WiFi;TV;kitchen;parking;BBQ` |
| `parking` | Parking details | `private, free, on site` |
| `check_in` / `check_out` | Times | `14:00` / `10:00` |
| `min_stay_low` / `min_stay_high` | Minimum nights by season | `2` / `3` |
| `price_low_eur` / `price_high_eur` | Nightly price per unit | `40` / `50` |
| `currency` | Display currency | `EUR` |
| `payment_currency` | How guests pay on site | `RSD` |
| `cleaning_fee` | One-time fee | `0` |
| `pet_fee` | Per stay | `0` |
| `extra_bed_fee` | Per night | `0` |
| `tourist_tax` | Note or amount | `per person/night, municipal rate` |
| `discount_7_nights` | Long-stay discount | `0%` |
| `photos_folder` | Where the curated photos live | `photos/ap1/` |
| `notes` | Anything guests must know | `quiet side, no parties` |

## Season definitions

Fill in real dates; do not hardcode "summer" in the engine.

| Season | From | To | Price |
|---|---|---|---|
| Low |  |  |  |
| Mid |  |  |  |
| High |  |  |  |
| Holidays |  |  |  |

## Rules to confirm

- price per unit vs per person;
- minimum stay on weekends and in high season;
- changeover days (if any);
- children/infants policy;
- pets;
- deposit and cancellation;
- tourist tax and eVisitor handling;
- check-in method (host welcome / self check-in).

## Photo checklist per unit

- [ ] Entrance / building
- [ ] Parking
- [ ] Living room ×2
- [ ] Kitchen ×2
- [ ] Every bedroom
- [ ] Bathroom
- [ ] Terrace / view
- [ ] Amenities (AC, TV, coffee station)
- [ ] Shared yard / BBQ / playground
- [ ] One off-season photo
- [ ] 12–20 curated photos, renamed and alt-texted
