# Keyword and page map — Sokobanja / Podinario

**Date:** 10 Nov 2026  
**Data:** [`data/keywords.json`](data/keywords.json) (227 unique suggestions)  
**Method:** Google and Bing autocomplete for 42 seeds (`node tools/keyword-research.mjs`)

> Autocomplete shows what people type; it does not show volume or difficulty.
> Once Search Console access is available, replace guesses with real impressions
> and positions. Treat this document as the content brief, not as proof of demand.

---

## 1. What the data says

- Accommodation searches are **price- and location-modified**: `cena`, `centar`,
  `akva park`, `booking`, `vauceri`, `za porodice`, `parking`.
- People also search **specific unit types**: `sobe`, `apartmani`, `vikendica`,
  `jednokrevetne sobe`.
- Nature queries are **question-shaped**: `kako stići`, `mapa`, `gde se nalazi`,
  `koliko km`, `nadmorska visina`, `vrh`, `vidikovac`.
- Local-life queries are concrete: `restorani cenovnik`, `vidikovac`, `kafane`,
  `terme radno vreme`, `noćno kupanje`, `parking zone`.
- English demand exists but is smaller and brand-led: `Sokobanja apartments`,
  `Sokobanja spa`, `Rtanj mountain hike`.

**Strategic reading:** the site should not try to win only "Sokobanja". It should
own the *decision* queries around staying in Sokobanja and the *planning* queries
around what to do there. Both feed the booking funnel.

---

## 2. Clusters and target pages

### A. Accommodation — commercial / transactional

| Query family (from autocomplete) | Intent | Target page |
|---|---|---|
| `apartmani Sokobanja`, `apartmani Sokobanja cena`, `apartmani Sokobanja centar`, `apartmani Sokobanja booking` | Book a stay | `/smestaj` + home |
| `privatni smeštaj Sokobanja`, `privatni smeštaj Sokobanja cena`, `sokobanja privatni smeštaj povoljno`, `privatni smeštaj Soko Banja cene` | Compare private stays | `/smestaj` |
| `smeštaj Sokobanja`, `smeštaj Sokobanja cena`, `smeštaj Sokobanja centar`, `smeštaj Sokobanja borici` | Compare stays | `/smestaj` |
| `sobe Sokobanja`, `sobe Sokobanja sa kupatilom cene`, `jednokrevetne sobe Sokobanja` | Room-level search | `/smestaj` (explain room types) |
| `smeštaj Sokobanja blizu akva parka`, `Sokobanja akva park smeštaj` | Location-driven | home + `/smestaj/apartman-*` |
| `apartmani Sokobanja sa bazenom`, `smeštaj Sokobanja sa bazenom` | **Not offered** — do not target | — |
| `apartmani Sokobanja prodaja`, `vikendica Sokobanja prodaja` | Property sale — **not our intent** | — |
| `apartmani Sokobanja na dlanu`, `halo oglasi`, `booking` | Portal/navigational | Be present on those portals, don't chase the query |
| `Sokobanja apartments`, `Sokobanja accommodation`, `Sokobanja spa apartments` | EN booking | `/en/` |

Unit pages should target long-tail combinations that match reality, for example:

- `apartman Sokobanja za 4 osobe`
- `apartman Sokobanja sa dve spavaće sobe`
- `apartman Sokobanja sa parkingom`
- `apartman Sokobanja blizu akva parka`
- `apartman Sokobanja sa terasom`

Only create these pages if the unit actually matches. No doorway pages.

### B. Sokobanja guide — informational, top of funnel

| Query family | Intent | Target page |
|---|---|---|
| `šta raditi u Sokobanji`, `Sokobanja izleti`, `Sokobanja izletišta`, `organizovani izleti Sokobanja` | Plan a trip | `/sokobanja` + `/sokobanja/sta-raditi` |
| `Sokobanja znamenitosti`, `Sokobanja sa decom` | Plan a trip | `/sokobanja/sta-raditi` |
| `Sokobanja događaji 2026`, `Sokobanja manifestacije 2026` | Events | `/sokobanja/manifestacije` + news |
| `Sokobanja vremenska prognoza`, `… 7/10/14/15/30 dana`, `… avgust/septembar/oktobar` | Weather | `/sokobanja/vremenska-prognoza` |

### C. Nature and routes — informational, strong local relevance

| Query family | Target page | Notes |
|---|---|---|
| `Ozren Sokobanja`, `Ozren mapa`, `Ozren putanja`, `Ozren km`, `Ozren nadmorska visina`, `Ozren restoran`, `Ozren bolnica` | `/sokobanja/atrakcije/ozren` | Answer each sub-question in H2/FAQ |
| `Rtanj planina`, `Rtanj visina`, `Rtanj vrh`, `Rtanj mapa`, `Rtanj misterije`, `Rtanj planinarenje 2026`, `Rtanj smeštaj` | `/sokobanja/atrakcije/rtanj` | Separate practical hiking section |
| `Ripaljka vodopad`, `Ripaljka kako stići`, `Ripaljka mapa`, `Ripaljka restoran`, `Ripaljka nadmorska visina` | `/sokobanja/atrakcije/ripaljka` | Very concrete; easy to answer well |
| `Sokograd`, `Sokograd Sokobanja`, `Sokograd tvrđava`, `Sokograd nadmorska visina` | `/sokobanja/atrakcije/sokograd` | Disambiguate from other Sokograds |
| `Vrmdža`, `Vrmdža jezero`, `Vrmdža šta videti`, `Vrmdža restorani`, `Vrmdža kafana`, `Vrmdža km`, `Vrmdža Fest` | `/sokobanja/atrakcije/vrmdza` | Lake + village + festival |
| `pešačke staze Sokobanja`, `planinarenje Sokobanja` | `/sokobanja/pesacke-staze` | Low autocomplete volume, high relevance |
| `biciklističke staze Sokobanja` | `/sokobanja/biciklisticke-staze` | Create demand with GPX and maps |

### D. Food, cafes, nightlife

| Query family | Target page |
|---|---|
| `restorani Sokobanja`, `restorani cenovnik`, `restorani vidikovac`, `restorani preporuka`, `restorani centar`, `Sokobanja restorani kafane` | `/sokobanja/restorani` |
| `kafići Sokobanja`, `noćni život Sokobanja` | `/sokobanja/barovi-kafici` |

### E. Practical / spa / transport

| Query family | Target page |
|---|---|
| `Sokobanja terme`, `Soko terme cene`, `Soko terme radno vreme`, `noćno kupanje`, `Soko terme kontakt` | `/sokobanja/terme` |
| `Sokobanja wellness`, `wellness centar`, `Sunce Sokobanja`, `Sokobanja spa` | `/sokobanja/wellness` |
| `Sokobanja banja`, `banja Sokobanja cene`, `vazdušna banja`, `Banjica` | `/sokobanja/banja` |
| `Sokobanja parking`, `parking zone`, `parking cena`, `besplatan parking`, `zona 1` | `/sokobanja/parking` |
| `Sokobanja događaji`, `manifestacije` | `/sokobanja/manifestacije` |

---

## 3. Page map (build order)

| Order | Page | Primary query | Why first |
|---:|---|---|---|
| 1 | `/smestaj` | `privatni smeštaj Sokobanja` | Money page, replaces `/privatan-smestaj/` |
| 2 | `/` | `apartmani Sokobanja` | Brand + conversion |
| 3 | `/smestaj/apartman-1`, `-2`, `-4`, `-5`, `studio` | `apartman Sokobanja …` | Long-tail and direct booking |
| 4 | `/sokobanja/atrakcije/ripaljka` | `Ripaljka kako stići` | Clear intent, low competition |
| 5 | `/sokobanja/atrakcije/ozren` | `Ozren mapa / putanja` | Strong local relevance |
| 6 | `/sokobanja/atrakcije/rtanj` | `Rtanj planinarenje` | High interest, evergreen |
| 7 | `/sokobanja/restorani` | `restorani Sokobanja` | Useful for guests, local links |
| 8 | `/sokobanja/terme` | `Soko terme cene` | High-volume practical query |
| 9 | `/sokobanja/sta-raditi` | `šta raditi u Sokobanji` | Hub page |
| 10 | `/sokobanja/parking` | `Sokobanja parking` | Practical, easy to rank |
| 11 | `/sokobanja/vremenska-prognoza` | `Sokobanja vremenska prognoza` | Traffic, low booking intent |
| 12 | `/sokobanja/manifestacije` | `manifestacije 2026` | Seasonal updates |
| 13 | `/sokobanja/atrakcije/vrmdza` | `Vrmdža jezero` | Day-trip content |
| 14 | `/sokobanja/atrakcije/sokograd` | `Sokograd tvrđava` | Day-trip content |
| 15 | `/sokobanja/pesacke-staze` | `pešačke staze Sokobanja` | Supports Ozren/Ripaljka |
| 16 | `/sokobanja/biciklisticke-staze` | `biciklističke staze Sokobanja` | Differentiator |
| 17 | `/sokobanja/barovi-kafici` | `kafići Sokobanja` | Local relevance |
| 18 | `/en/…` | `Sokobanja apartments` | Foreign guests, low effort after SR |

---

## 4. Terms to avoid or handle carefully

| Term | Why |
|---|---|
| `apartmani Sokobanja sa bazenom`, `smeštaj sa bazenom` | Podinario has no pool; targeting it creates bounce and mistrust |
| `apartmani Sokobanja prodaja`, `vikendica prodaja` | Property sale, not rent |
| `sobe 500 dinara`, `smeštaj 1000 dinara` | Price expectation far below the offer |
| `apartmani Sokobanja na dlanu`, `halo oglasi` | Portal navigation; be listed there instead |
| `Sokobanja hotel`, `Sokobanja resort` | Different category; do not pretend to be a hotel |
| `Sokograd manastir`, `Sokograd Ljubovija` | Different places; disambiguate clearly |

Being honest about what the property offers is both an SEO and a conversion
strategy: wrong-intent traffic increases bounce and lowers trust.

---

## 5. Content brief rules

- One page answers one intent; do not merge "apartments" and "things to do".
- Every page: H1 with the primary phrase, 600–1,200 words of original Serbian,
  original photos, a map where relevant, and internal links to units and booking.
- Each nature/guide page ends with "Gde odsesti" linking to `/smestaj` — natural,
  not spammy.
- Weather page: embed a real forecast widget and explain the seasons; do not
  publish a static fake forecast.
- Restaurants/bars: factual, dated ("provereno u novembru 2026"), no invented
  ratings or defamatory claims.
- English pages are real translations, not auto-translated dumps.
- Update seasonal pages every year and change the visible "updated" date.

---

## 6. Validation plan

1. Get Search Console access (Site Kit is already installed).
2. Export 16 months of queries and pages; add real impressions/CTR to this map.
3. Check Google Trends for seasonality (`Sokobanja`, `Rtanj`, `Soko Terme`).
4. Use a keyword tool trial (Ahrefs/Semrush/Mangools) for volume and difficulty on
   the top 40 terms.
5. Build the first 10 pages, then measure which clusters actually convert to
   booking requests before adding more.
