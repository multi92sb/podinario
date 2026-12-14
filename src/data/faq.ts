export interface FaqItem {
  q: string;
  a: string;
}

/** Shared between the /smestaj/ page, its FAQ schema and the unit pages. */
export const stayFaq: FaqItem[] = [
  {
    q: "Koliko jedinica ima Podinario u Sokobanji?",
    a: "Pet: četiri apartmana i studio, svi u istom dvorištu u Sokobanji. Svaka jedinica ima svoju terasu, Wi-Fi i obezbeđen parking.",
  },
  {
    q: "Koliko košta noćenje?",
    a: "Od 30 € za Studio do 50 € za Apartman 4, po apartmanu za noć. Cena je ista za celu sezonu i ne zavisi od broja osoba u jedinici.",
  },
  {
    q: "Koji apartman prima sedam osoba?",
    a: "Apartman 1 i Apartman 2, oba od 70 m² sa dve spavaće sobe. Za pet osoba je Apartman 4, za četiri Apartman 5, a Studio prima dve do tri osobe.",
  },
  {
    q: "Da li je parking besplatan?",
    a: "Da. Obezbeđen parking je u dvorištu, za svaku jedinicu, i ne naplaćuje se.",
  },
  {
    q: "Koliko je udaljen Akva park?",
    a: "Akva park Podina je 5–10 minuta od objekta. Isto važi i za centar Sokobanje i gradsko šetalište.",
  },
  {
    q: "Kako se plaća boravak?",
    a: "Samo gotovinom. Na sajtu nema online plaćanja i ne tražimo podatke o platnim karticama. Tačan iznos potvrđujemo pre dolaska.",
  },
  {
    q: "Da li su kućni ljubimci dozvoljeni?",
    a: "Da, bez doplate. Molimo vas da psa ili mačku najavite u poruci, zbog ostalih gostiju u dvorištu.",
  },
  {
    q: "Kako funkcioniše rezervacija?",
    a: "Izaberete jedinicu i datume i pošaljete zahtev. Zahtev ne blokira termin dok ga ne potvrdimo emailom ili telefonom; tek tada se datumi blokiraju u kalendaru.",
  },
];
