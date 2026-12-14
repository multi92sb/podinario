import type { FaqItem } from "./faq";

export interface UseCase {
  title: string;
  text: string;
}

export interface UnitContent {
  metaTitle: string;
  metaDescription: string;
  bestFor: UseCase[];
  faq: FaqItem[];
}

/** Distances are the same for every unit — they share one yard and one address. */
export const nearby = [
  { label: "Centar Sokobanje", value: "5–10 minuta", href: "/sokobanja/" },
  {
    label: "Akva park Podina",
    value: "5–10 minuta",
    href: "/sokobanja/atrakcije/akva-park/",
  },
  {
    label: "Vodopad Ripaljka",
    value: "oko 5 km",
    href: "/sokobanja/atrakcije/ripaljka/",
  },
  {
    label: "Planina Ozren",
    value: "oko 5 km do bolnice",
    href: "/sokobanja/atrakcije/ozren/",
  },
  {
    label: "Sokograd i Lepterija",
    value: "oko 2 km",
    href: "/sokobanja/atrakcije/sokograd/",
  },
  {
    label: "Vrmdža i jezero",
    value: "oko 15 km",
    href: "/sokobanja/atrakcije/vrmdza/",
  },
  {
    label: "Planina Rtanj",
    value: "oko 30 km",
    href: "/sokobanja/atrakcije/rtanj/",
  },
];

export const unitContent: Record<string, UnitContent> = {
  ap4: {
    metaTitle: "Apartman 4 Sokobanja — 50 m², do 5 osoba",
    metaDescription:
      "Najnoviji apartman u Podinariu: 50 m², dnevna soba, spavaća soba i velika trpezarija, terasa i parking. 50 € po apartmanu za noć.",
    bestFor: [
      {
        title: "Porodica sa decom",
        text: "Dnevna soba i odvojena spavaća soba daju deci i roditeljima svoj prostor, a dvorište sa trampolinom je odmah ispred vrata.",
      },
      {
        title: "Manja grupa prijatelja",
        text: "Velika trpezarija služi i za zajedničke obroke i za druženje uveče, bez gužve u dnevnoj sobi.",
      },
      {
        title: "Gosti koji žele nov apartman",
        text: "Apartman 4 je poslednji uređen u kući, pa je najbolji izbor ako je nov nameštaj i oprema prioritet.",
      },
    ],
    faq: [
      {
        q: "Koliko osoba prima Apartman 4?",
        a: "Do pet osoba, na 50 m². Spavaća soba je odvojena od dnevne sobe, a u apartmanu je i velika trpezarija.",
      },
      {
        q: "Po čemu se Apartman 4 razlikuje od ostalih?",
        a: "Najnoviji je i ima veliku trpezariju, koju ostali apartmani nemaju u toj meri. Površina je 50 m², što ga čini najprostranijim od manjih jedinica.",
      },
      {
        q: "Da li Apartman 4 ima terasu?",
        a: "Da, apartman ima svoju terasu, a gostima je na raspolaganju i zajedničko dvorište sa roštiljem i parkingom.",
      },
    ],
  },
  ap2: {
    metaTitle: "Apartman 2 Sokobanja — 70 m², dve spavaće sobe",
    metaDescription:
      "Apartman od 70 m² sa dve spavaće sobe i dve terase, za do 7 osoba. Mirno dvorište, Wi-Fi i besplatan parking, 5–10 minuta od Akva parka.",
    bestFor: [
      {
        title: "Dve porodice zajedno",
        text: "Dve spavaće sobe i dnevna soba daju dovoljno mesta za sedam osoba, bez spavanja u dnevnoj sobi.",
      },
      {
        title: "Porodica sa starijom decom",
        text: "Dve terase i dnevna soba znače da svako nađe svoj kutak, a sve je u istom dvorištu sa parkingom.",
      },
      {
        title: "Duži boravak",
        text: "70 m², dve spavaće sobe i čajna kuhinja rade i kada ostanete nedelju ili dve, ne samo za vikend.",
      },
    ],
    faq: [
      {
        q: "Koliko osoba prima Apartman 2?",
        a: "Do sedam osoba. Ima 70 m², dve spavaće sobe, dnevnu sobu i dve terase.",
      },
      {
        q: "Koliko spavaćih soba ima Apartman 2?",
        a: "Dve spavaće sobe, plus dnevna soba. To je jedan od dva apartmana u kući koji primaju sedam osoba.",
      },
      {
        q: "Ima li Apartman 2 dve terase?",
        a: "Da, dve terase. Jedna je vezana za dnevni prostor, a druga za spavaći deo apartmana.",
      },
    ],
  },
  ap1: {
    metaTitle: "Apartman 1 Sokobanja — 70 m² sa velikom kuhinjom",
    metaDescription:
      "Prostran apartman od 70 m²: dve spavaće sobe, velika kuhinja i trpezarija, terasa i parking. Za do 7 osoba, 40 € po apartmanu za noć.",
    bestFor: [
      {
        title: "Porodica koja kuva",
        text: "Velika kuhinja sa trpezarijom napravljena je za pripremu obroka, ne samo za kafu i sendvič.",
      },
      {
        title: "Duži odmor",
        text: "Dve spavaće sobe, trpezarija i terasa drže ritam i kada ostanete dve nedelje.",
      },
      {
        title: "Dve porodice ili grupa prijatelja",
        text: "Sedam osoba u 70 m², sa odvojenim spavaćim sobama i zajedničkim dnevnim prostorom.",
      },
    ],
    faq: [
      {
        q: "Koliko osoba prima Apartman 1?",
        a: "Do sedam osoba, na 70 m². Ima dve spavaće sobe, dnevnu sobu, veliku kuhinju, trpezariju i terasu.",
      },
      {
        q: "Da li Apartman 1 ima punu kuhinju?",
        a: "Da, veliku kuhinju sa trpezarijom — najveću u kući. Namenjena je pripremi obroka, ne samo brzom doručku.",
      },
      {
        q: "Zašto izabrati Apartman 1, a ne Apartman 2?",
        a: "Oba imaju 70 m² i primaju sedam osoba. Apartman 1 je bolji ako vam je važna kuhinja i trpezarija, a Apartman 2 ako želite dve terase.",
      },
    ],
  },
  ap5: {
    metaTitle: "Apartman 5 Sokobanja — 40 m², do 4 osobe",
    metaDescription:
      "Kompaktan apartman od 40 m² sa spavaćom sobom, kuhinjom i terasom, za do 4 osobe. Wi-Fi, parking i mirno dvorište. 40 € po apartmanu za noć.",
    bestFor: [
      {
        title: "Par sa detetom",
        text: "Odvojena spavaća soba i dnevni deo znače da dete spava, a vi ne morate da budete u mraku.",
      },
      {
        title: "Dve osobe koje žele odvojenu sobu",
        text: "Manji apartman, ali sa spavaćom sobom odvojenom od dnevnog prostora — udobnije od studija za duži boravak.",
      },
      {
        title: "Kraći odmor",
        text: "40 m² je dovoljno za četiri osobe na nekoliko dana, uz terasu i parking u dvorištu.",
      },
    ],
    faq: [
      {
        q: "Koliko osoba prima Apartman 5?",
        a: "Do četiri osobe, na 40 m². Ima spavaću sobu, dnevni deo, kuhinju, kupatilo i terasu.",
      },
      {
        q: "Da li Apartman 5 ima odvojenu spavaću sobu?",
        a: "Da. Spavaća soba je odvojena od dnevnog prostora, što ga razlikuje od Studija.",
      },
      {
        q: "Može li se u Apartmanu 5 pripremati hrana?",
        a: "Da, apartman ima kuhinju sa frižiderom i šporetom, kao i sve ostale jedinice u kući.",
      },
    ],
  },
  studio: {
    metaTitle: "Studio apartman Sokobanja — 30 m² za dvoje",
    metaDescription:
      "Studio od 30 m² sa kuhinjom i terasom, za dve do tri osobe. Idealno za kraći odmor u Sokobanji. Wi-Fi, parking, 30 € po apartmanu za noć.",
    bestFor: [
      {
        title: "Par",
        text: "Jedinstven prostor sa ležajem, sedišnim delom i trpezarijom, dovoljan za vikend ili nedelju dana.",
      },
      {
        title: "Putnik koji dolazi sam",
        text: "Najniža cena u kući, a i dalje sa sopstvenim kupatilom, kuhinjom, terasom i parkingom.",
      },
      {
        title: "Kraći boravak",
        text: "Kada vam je potreban čist i miran smeštaj na par noći, bez dodatnog prostora koji nećete koristiti.",
      },
    ],
    faq: [
      {
        q: "Koliko osoba prima Studio?",
        a: "Dve do tri osobe, na 30 m². Prostor je jedinstven, sa ležajem, sedišnim delom, trpezarijom i kuhinjom.",
      },
      {
        q: "Da li Studio ima odvojenu spavaću sobu?",
        a: "Ne. Studio je jedinstven prostor, bez odvojene spavaće sobe — to je i razlog zašto je najniža cena u kući.",
      },
      {
        q: "Da li Studio ima kuhinju i terasu?",
        a: "Da, oboje. Kuhinja je opremljena frižiderom i šporetom, a terasa je deo jedinice.",
      },
    ],
  },
};
