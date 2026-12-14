# Smeštaj SEO — izmene (14.12.2026.)

**Cilj:** pretvoriti saobraćaj sa stranica atrakcija u upite za smeštaj i popraviti
tehničke propuste na stranicama jedinica.

**Osnov:** Search Console, 15.11–12.12.2026 — 550 prikaza, 1 klik, pozicija 13,5.
Atrakcije nose 434 prikaza; `/smestaj/` 12, stranice apartmana 1–3, pozicije 43–66.

---

## Šta je urađeno

### Tehnički deo

- **H1 na stranicama jedinica.** Do sada nije postojao nijedan `<h1>`; ime jedinice
  je bilo običan `<p>`. Sada je H1 „Apartman 4 u Sokobanji“ itd., van `<aside>`.
- **Naslovi u granicama.** `BaseLayout` dobio opcioni `titleSuffix`; stranice
  jedinica i atrakcija koriste kraći `| Podinario`, pa su svi naslovi ≤ 60 znakova.
- **`bedroomsLabel`.** Studio više ne prikazuje „Spavaće sobe: Studio“ — polje se
  izostavlja kada jedinica nema spavaću sobu.
- **Trailing slash.** Sve interne veze ka `/smestaj/`, `/sokobanja/`, `/galerija/`,
  `/uslovi-rezervacije/`, `/privatnost/`, `/krediti-fotografija/` — nema više 301
  skoka na sopstvenim linkovima.
- **Akva park.** Uklonjeno „hoda“ iz tvrdnje „5–10 minuta“ (tvrdnja ostaje ista).

### `/smestaj/`

- Novi title/description i H1 „Apartmani u Sokobanji“.
- Tabela „Koji apartman za koliko osoba“ (površina, gostiju, sobe, cena).
- Blok „Gde se nalazimo“ sa adresom i linkom na Google Maps.
- Blok „Šta je blizu“ sa svih sedam atrakcija i udaljenostima.
- FAQ sa 8 pitanja + `FAQPage` schema.
- Breadcrumb schema.

### Stranice jedinica

- Jedinstveni title i description za svaku jedinicu.
- „Za koga je ovaj apartman“ — tri scenarija po jedinici.
- „Šta je blizu“ — sedam lokacija sa linkovima.
- FAQ od 3 pitanja po jedinici + `FAQPage` schema.
- `Apartment` schema dobila `address`, `geo` i `containedInPlace`.

### Atrakcije

- Jedinstveni anchor tekst ka `/smestaj/` na svakoj stranici (npr. „smeštaj blizu
  Ozrena“, „apartmani blizu Akva parka“), plus link u tekstu prvog bloka.
- Novi title-i prilagođeni upitima („Planina Ozren kod Sokobanje — vrh i staze“,
  „Akva park Podina, Sokobanja — cene i ulaz“), sufiks `| Podinario`.

### `/sokobanja/` i početna

- Naslov skraćen sa 86 na 59 znakova.
- CTA „Smeštaj u Sokobanji“, linkovi sa trailing slash.
- Početna: „Svi apartmani u Sokobanji“ umesto „Svi apartmani“.

---

## Šta meriti

- GSC, 28 dana, po stranici i po upitu: `apartmani sokobanja`, `smestaj sokobanja`,
  `dvokrevetni apartmani sokobanja`, `privatni smestaj sokobanja`.
- CTR na stranicama atrakcija (novi naslovi) — očekuje se pomeraj pre pozicije.
- Prvi klikovi na `/smestaj/` i na stranice jedinica.
- Prvi zahtevi za rezervaciju iz first-party analitike.

**Ne menjati u istom periodu:** sitemap, canonical logiku, cene i uslove.

---

## Šta nije dirano

- `aggregateRating` nije dodat: ocena 9,8 je sa Booking-a i Google ne priznaje
  sopstvene ocene za ovaj tip objekta.
- Raspored kreveta se nigde ne prikazuje (dogovor za Apartman 4 važi za sve).
- Media Studio i 3D tura ostaju van ovog paketa.
