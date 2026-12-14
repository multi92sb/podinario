/**
 * Per-attraction SEO copy.
 *
 * Titles stay under 60 characters together with the `| Podinario` suffix, and
 * the anchors are deliberately different on every page so the link to /smestaj/
 * does not look templated.
 */
export const attractionSeo: Record<
  string,
  { title: string; stayAnchor: string }
> = {
  ripaljka: {
    title: "Vodopad Ripaljka — staza, visina i dolazak",
    stayAnchor: "apartmani kod Ripaljke",
  },
  ozren: {
    title: "Planina Ozren kod Sokobanje — vrh i staze",
    stayAnchor: "smeštaj blizu Ozrena",
  },
  rtanj: {
    title: "Rtanj — uspon iz Sokobanje, vrh i visina",
    stayAnchor: "apartmani za Rtanj",
  },
  sokograd: {
    title: "Sokograd i Lepterija — tvrđava kod Sokobanje",
    stayAnchor: "smeštaj blizu Sokograda",
  },
  vrmdza: {
    title: "Selo Vrmdža i jezero — izlet iz Sokobanje",
    stayAnchor: "smeštaj za obilazak Vrmdže",
  },
  "akva-park": {
    title: "Akva park Podina, Sokobanja — cene i ulaz",
    stayAnchor: "apartmani blizu Akva parka",
  },
  "sest-kace": {
    title: "Šest kače — izletište uz Sokobanju",
    stayAnchor: "apartmani u centru Sokobanje",
  },
};

export const attractionTitle = (slug: string, fallbackName: string) =>
  attractionSeo[slug]?.title ?? `${fallbackName} — Sokobanja`;

export const stayAnchor = (slug: string) =>
  attractionSeo[slug]?.stayAnchor ?? "apartmani i studio u Sokobanji";
