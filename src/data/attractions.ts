import type { ImageMetadata } from 'astro';
import rtanjImage from '../assets/guide/rtanj.jpg';
import akvaParkImage from '../assets/guide/akva-park.jpg';
import akvaParkCardImage from '../assets/guide/akva-park-card.jpg';
import sestKaceImage from '../assets/guide/sest-kace.jpg';
import ripaljkaImage from '../assets/guide/ripaljka.jpg';
import ozrenImage from '../assets/guide/ozren.jpg';
import sokogradImage from '../assets/guide/sokograd.jpg';
import vrmdzaImage from '../assets/guide/vrmdza.jpg';

export interface Attraction {
  slug: string;
  name: string;
  navLabel: string;
  tagline: string;
  metaDescription: string;
  /** Shown as quick facts on the page and on the hub cards. */
  distance: string;
  duration: string;
  bestTime: string;
  free: string;
  intro: string[];
  highlights: { title: string; text: string }[];
  practical: { label: string; value: string }[];
  image?: ImageMetadata;
  cardImage?: ImageMetadata;
  imageAlt?: string;
  related: string[];
}

export const attractions: Attraction[] = [
  {
    slug: 'ripaljka',
    name: 'Vodopad Ripaljka',
    navLabel: 'Ripaljka',
    tagline: 'Vodopad na Ozrenu, pet kilometara od centra Sokobanje.',
    metaDescription:
      'Vodopad Ripaljka u Sokobanji: kako stići, koliko traje šetnja, kada ima najviše vode i šta očekivati od staza na Ozrenu.',
    distance: 'oko 5 km od centra',
    duration: '15–20 min peške od parkinga',
    bestTime: 'proleće, posle kiše',
    free: 'besplatan ulaz',
    intro: [
      'Ripaljka je najpoznatiji vodopad u okolini Sokobanje i jedno od onih mesta koja se lako obiđu, a ostave jak utisak. Nalazi se na reci Gradašnici, na obroncima Ozrena, oko pet kilometara od centra banje i neposredno ispod Specijalne bolnice Ozren.',
      'Vodopad čini niz od jedanaest kaskada ukupne visine oko 40 metara. Glavni slap, Velika Ripaljka, visok je između 11 i 14 metara, u zavisnosti od količine vode. Ime dolazi od lokalnog izraza „ripati“ — skakati — jer voda ne teče nizvodno, nego „ripa“ preko stena.',
      'Ripaljka je zaštićena još sredinom 20. veka, kao jedan od prvih spomenika prirode u Srbiji. Najlepša je u proleće, kada se topi sneg i vodotok je pun. U sušnim letnjim mesecima ume da presuši, pa ako je vodopad glavni razlog dolaska, proverite doba godine pre polaska.',
    ],
    highlights: [
      {
        title: 'Staza kroz šumu',
        text: 'Od parkinga kod bolnice do vodopada vodi uređena, ali mestimično strma staza kroz šumu. Za običnu šetnju dovoljno je 15 do 20 minuta, a obuća sa đonom olakšava silazak.',
      },
      {
        title: 'Piknik prostor',
        text: 'Iznad vodopada uređen je prostor sa klupama i stolovima, dobar za pauzu i ručak iz ranca. Kante i mobilijar postoje, ali vodu i hranu je najsigurnije poneti.',
      },
      {
        title: 'Kombinacija sa Ozrenom',
        text: 'Ripaljka se prirodno spaja sa obilaskom Ozrena: bolnički park, vidikovci, izletišta Očno i Kalinovica i manastir Jermenčić mogu da stanu u isto pre podne.',
      },
    ],
    practical: [
      { label: 'Pristup', value: 'Autom do parkinga kod bolnice Ozren, zatim peške' },
      { label: 'Terenski uslovi', value: 'Strma staza, klizne stene pored vode' },
      { label: 'Ponesite', value: 'Vodu, obuću sa đonom, jaknu i zaštitu od sunca' },
      { label: 'Napomena', value: 'Leti vodotok zna da presuši — proverite pre dolaska' },
    ],
    image: ripaljkaImage,
    imageAlt: 'Vodopad Ripaljka u zelenoj šumi, sa stazom i drvenim mostićem',
    related: ['ozren', 'sokograd', 'rtanj'],
  },
  {
    slug: 'ozren',
    name: 'Planina Ozren',
    navLabel: 'Ozren',
    tagline: 'Šumovita planina iznad Sokobanje, sa vidikovcima i izletištima.',
    metaDescription:
      'Planina Ozren kod Sokobanje: Leskovik 1.174 m, izletišta Očno i Kalinovica, manastir Jermenčić, staze i saveti za izlet.',
    distance: 'oko 5 km do bolničkog parka',
    duration: 'pola dana za izletišta, ceo dan za vrh',
    bestTime: 'maj–oktobar',
    free: 'besplatan pristup',
    intro: [
      'Ozren je planina koja se izdiže južno od Sokobanje i zajedno sa Devicom zatvara sokobanjsku kotlinu. Najviši vrh je Leskovik, visok 1.174 metra. Planina je poznata po gustim šumama, čistom vazduhu i brojnim izvorima, zbog čega je Sokobanja i postala vazdušna banja.',
      'Već na pet kilometara od centra počinje planinski deo: bolnički kompleks Ozren, uređena izletišta, staze i vidikovci. Ovo nije visokoplaninski teren, ali nije ni gradski park — dobri putevi vode do izletišta, dok se do Leskovika ide ozbiljnijom planinarskom stazom.',
      'Ozren je dobar izbor i za porodice koje žele kratku šetnju i za planinare koji traže celodnevni uspon. Ako imate samo jedno pre podne, birajte izletište i vidikovac; ako imate ceo dan, idite na vrh.',
    ],
    highlights: [
      {
        title: 'Očno i Kalinovica',
        text: 'Dve uređene livade na Ozrenu, sa klupama, stolovima i starim drvećem. Do njih se stiže kolima, a pogled sa vidikovca na putu prema Očnoj bolnici otkriva skoro celu sokobanjsku kotlinu i Rtanj u daljini.',
      },
      {
        title: 'Manastir Jermenčić',
        text: 'Manastir iz 14. veka posvećen arhangelima Gavrilu i Mihailu nalazi se na Ozrenu, okružen šumom. Mirno mesto za kratku posetu, uz uvažavanje pravila manastira.',
      },
      {
        title: 'Leskovik, 1.174 m',
        text: 'Najviši vrh Ozrena traži uspon od nekoliko sati, u zavisnosti od početne tačke. Staze su markirane, ali nisu svuda uređene — mapa, voda i provera vremena su obavezni.',
      },
      {
        title: 'Paraglajding',
        text: 'Ozren je od sredine 2010-ih poznat kao mesto za paraglajding. Letači dolaze zbog termike i preglednosti terena, a poletišta se nalaze na planinskim padinama iznad Sokobanje.',
      },
    ],
    practical: [
      { label: 'Pristup', value: 'Autom do bolničkog parka i izletišta; vrh peške' },
      { label: 'Najlakši izlet', value: 'Vidikovac, Očno i Kalinovica — 2 do 3 sata' },
      { label: 'Za vrh', value: 'Markirane staze, 3+ sata uspona, dobra oprema' },
      { label: 'Napomena', value: 'Planinski putevi su uski; izbegavajte noćnu vožnju' },
    ],
    image: ozrenImage,
    imageAlt: 'Pogled sa Ozrena na sokobanjsku kotlinu i planinu Rtanj',
    related: ['ripaljka', 'rtanj', 'vrmdza'],
  },
  {
    slug: 'rtanj',
    name: 'Planina Rtanj',
    navLabel: 'Rtanj',
    tagline: 'Piramidalni Šiljak od 1.565 metara, najmarkantniji vrh istočne Srbije.',
    metaDescription:
      'Planina Rtanj i vrh Šiljak (1.565 m): kako stići iz Sokobanje, koliko traje uspon, šta poneti i kada je najbolje vreme za planinarenje.',
    distance: 'oko 30 km kolima do podnožja',
    duration: '5–6 sati za uspon i silazak',
    bestTime: 'maj–jun, septembar–oktobar',
    free: 'besplatan pristup',
    intro: [
      'Rtanj se vidi iz skoro cele sokobanjske kotline: pravilan trougao koji se izdiže severno od grada. Najviši vrh je Šiljak, na 1.565 metara, i predstavlja jedan od najoštrijih i najprepoznatljivijih vrhova u istočnoj Srbiji.',
      'Planina je poznata po kraškom reljefu, vrtаčama i strmim krečnjačkim liticama, ali i po bogatoj flori. Na Rtnju raste endemična rtanjska metvica (Nepeta rtanjensis), a tradicionalni rtanjski čaj priprema se od planinskog čubra. Zbog svega toga Rtanj je zaštićeno prirodno dobro.',
      'Najlakši prilaz je preko sela Mužinac, odakle vodi markirana staza do vrha. Uspon traje tri do četiri sata i traži kondiciju: visinska razlika je oko 1.000 metara, a gornji deo je izložen vetru i suncu. Sa vrha se po vedrom vremenu vide Stara planina, Suva planina, Ozren i Devica.',
      'Uz Rtanj se vežu i brojne legende, od priča o skrivenom blagu do „energetskih“ svojstava planine. Za posetu su ipak najvažniji obični saveti: rano kretanje, dovoljno vode, provera prognoze i svest da se vreme na vrhu menja brzo.',
    ],
    highlights: [
      {
        title: 'Šiljak, 1.565 m',
        text: 'Glavni cilj uspona. Sam vrh je uzak i stena, pa se ne preporučuje osobama koje se plaše visine ili idu bez iskustva u planini. Po grmljavini se ne penje — vrh je izložen udarima groma.',
      },
      {
        title: 'Rtanjska kapela',
        text: 'Na vrhu se nalaze ostaci kapele-mauzoleja koji je 1932. godine podigla Greta Minh, supruga rudarskog preduzetnika Julijusa Minha. Objekat je kasnije rušen, ali ostatke i danas obilaze posetioci.',
      },
      {
        title: 'Rtanjski čaj',
        text: 'Čubar sa Rtnja koristi se za pripremu aromatičnog čaja koji se prodaje po celoj Srbiji. Ako kupujete, tražite proizvod sa naznačenim poreklom — rtanjski čaj je često ime, a ne garantovano poreklo.',
      },
      {
        title: 'Vrmdža i jezero',
        text: 'Ako idete kolima, usput možete spojiti Vrmdžu i Vrmdžansko jezero. To je dobar način da dan na Rtnju bude više izlet nego samo uspon.',
      },
    ],
    practical: [
      { label: 'Pristup', value: 'Put Sokobanja–Trgovište–Mužinac, pa markirana staza' },
      { label: 'Uspon', value: '3–4 sata gore, 2–3 sata dole, oko 1.000 m uspona' },
      { label: 'Oprema', value: 'Planinarske cipele, 2 l vode, slojevita odeća, kapa' },
      { label: 'Napomena', value: 'Bez uspona po kiši, magli i grmljavini; vrh je izložen' },
    ],
    image: rtanjImage,
    imageAlt: 'Rtanj u zoru, staza koja vodi ka vrhu Šiljak',
    related: ['vrmdza', 'ozren', 'ripaljka'],
  },
  {
    slug: 'sokograd',
    name: 'Sokograd i Lepterija',
    navLabel: 'Sokograd',
    tagline: 'Srednjovekovna tvrđava nad kanjonom Moravice, dva kilometra od centra.',
    metaDescription:
      'Sokograd i Lepterija kod Sokobanje: istorija tvrđave, staza kroz kanjon Moravice, Lepterija izletište i saveti za obilazak.',
    distance: 'oko 2 km od centra',
    duration: '2–3 sata za obilazak',
    bestTime: 'proleće i jesen',
    free: 'besplatan pristup',
    intro: [
      'Sokograd je srednjovekovna tvrđava podignuta na steni iznad kanjona reke Moravice, oko dva kilometra jugoistočno od centra Sokobanje. Nastao je krajem 13. i početkom 14. veka, na temeljima starijeg antičkog i vizantijskog utvrđenja.',
      'Grad se sastojao iz Donjeg i Gornjeg grada. Danas su najbolje očuvani delovi bedema, glavna kapija i četvorougaona kula, a sa stena se pruža pogled na kanjon i okolne šume. Tvrđava je razorena u 15. veku, u borbama za turski presto.',
      'Do Sokograda se najčešće dolazi iz izletišta Lepterija, koje je udaljeno oko dva kilometra od centra i uređeno za piknik. Staza od Lepterije do tvrđave je kratka, ali strma i kamenita — to nije šetnja u papučama. Za obilazak treba izdvojiti dva do tri sata, uključujući pauzu pored reke.',
      'Kanjon Moravice je zaštićeni predeo izuzetnih odlika „Lepterija–Sokograd“. Dubok je oko 140 metara, a reka pravi virove i brzake između stenovitih obala. Leti se ovde kupa, ali vodostaj i struja nisu za nepažljivo kupanje.',
    ],
    highlights: [
      {
        title: 'Tvrđava na steni',
        text: 'Ostaci Sokograda dostupni su uskom pešačkom stazom. Obavezno je obući cipele sa dobrim đonom i izbegavati mokre dane, kada su stene klizave.',
      },
      {
        title: 'Lepterija',
        text: 'Uređeno izletište sa klupama, stolovima i pristupom reci. Najlakši način da se dođe je asfaltnim putem, a lepši peške uz Moravicu iz centra Sokobanje.',
      },
      {
        title: 'Vidikovci',
        text: 'Sa staza iznad kanjona vide se sokobanjska kotlina, Rtanj i Devica. Rano jutro i kasno popodne daju najbolje svetlo za fotografije.',
      },
      {
        title: 'Za decu',
        text: 'Lepterija je prijatna za porodice, ali sam uspon do tvrđave nije prilagođen deci u kolicima. Za mlađu decu birajte šetnju pored reke.',
      },
    ],
    practical: [
      { label: 'Pristup', value: 'Peške iz centra ili autom do Lepterije' },
      { label: 'Staza', value: 'Kratka, strma i kamenita deonica do tvrđave' },
      { label: 'Ponesite', value: 'Vodu, obuću za stene, sredstvo protiv komaraca' },
      { label: 'Napomena', value: 'Nema stalne službe na lokalitetu; pazite na ivice' },
    ],
    image: sokogradImage,
    imageAlt: 'Bedemi srednjovekovnog Sokograda na steni iznad kanjona Moravice',
    related: ['ripaljka', 'sest-kace', 'ozren'],
  },
  {
    slug: 'vrmdza',
    name: 'Vrmdža i Vrmdžansko jezero',
    navLabel: 'Vrmdža',
    tagline: 'Planinsko selo pod Rtnjem, jezero i etno nasleđe.',
    metaDescription:
      'Vrmdža kod Sokobanje: Vrmdžansko jezero, seoski turizam, crkva Svete Trojice, Vrmdža Fest i saveti za izlet od oko 15 kilometara.',
    distance: 'oko 15 km od centra',
    duration: 'pola dana',
    bestTime: 'april–oktobar',
    free: 'besplatan pristup jezeru',
    intro: [
      'Vrmdža je planinsko selo u opštini Sokobanja, smešteno na 400 do 600 metara nadmorske visine, u podnožju Rtnja. Od Sokobanje je udaljeno oko 15 kilometara, a put je asfaltiran do sela, dok se do jezera nastavlja makadamom.',
      'Selo je razbijenog tipa, sastavljeno od više zaselaka, sa starim kućama, voćnjacima i etno restoranima u bivšim vodenicama. U centru se izdvaja stena „Latinski grad“, ostaci antičkog utvrđenja, a u selu je i crkva Svete Trojice iz 1818. godine.',
      'Vrmdžansko jezero nalazi se oko tri kilometara od sela, u najnižem delu Rtnja. Malo je, mirno i okruženo livadama i šumarcima — dobro za kratku šetnju, piknik i ribolov. Površina je oko dva hektara, a voda je hladna i bistra.',
      'Vrmdža je poznata i po Vrmdža Festu, festivalu ekološkog, turističkog i etno dokumentarnog filma, koji se održava leti. Ako planirate izlet, proverite datum festivala — selo tada bude puno, ali i življe nego inače.',
    ],
    highlights: [
      {
        title: 'Vrmdžansko jezero',
        text: 'Malo prirodno jezero u podnožju Rtnja, sa mestima za sedenje i kratkom stazom oko vode. Nije uređeno kao akva park — nema spasioca ni sadržaja, pa je to izlet za mir, ne za celodnevno kupanje.',
      },
      {
        title: 'Etno restorani',
        text: 'Nekoliko restorana radi u adaptiranim vodenicama i nudi domaću hranu. Radno vreme i ponuda se menjaju sezonski, pa je pametno pozvati pre polaska.',
      },
      {
        title: 'Crkva Svete Trojice',
        text: 'Crkva iz 1818. godine sa ikonostasom iz 19. veka. Selo ima i etno muzej u parohijskom domu, sa nošnjama, grnčarijom i alatima iz ovog kraja.',
      },
      {
        title: 'Rtanj iz blizine',
        text: 'Iz Vrmdže se vidi zapadna strana Rtnja. Za ozbiljan uspon na Šiljak treba planirati ceo dan, a najlakši prilaz je ipak preko Mužinca.',
      },
    ],
    practical: [
      { label: 'Pristup', value: 'Asfalt do sela, makadam do jezera' },
      { label: 'Trajanje', value: 'Pola dana sa ručkom u selu' },
      { label: 'Ponesite', value: 'Gotovinu, vodu, obuću za makadam' },
      { label: 'Napomena', value: 'Nema velikih prodavnica; proverite radno vreme restorana' },
    ],
    image: vrmdzaImage,
    imageAlt: 'Vrmdžansko jezero u podnožju Rtnja u večernjem svetlu',
    related: ['rtanj', 'ozren', 'sokograd'],
  },
  {
    slug: 'akva-park',
    name: 'Akva park Podina',
    navLabel: 'Akva park',
    tagline: 'Bazeni i tobogani na 1,5 km od centra — najbolji izbor za tople dane.',
    metaDescription:
      'Akva park Podina u Sokobanji: bazeni, tobogani, radno vreme, cene ulaznica, saveti za posetu sa decom i koliko je daleko od smeštaja.',
    distance: 'oko 1,5 km od centra',
    duration: '2–5 sati',
    bestTime: 'jun–avgust',
    free: 'ulaznica se plaća',
    intro: [
      'Akva park Podina je kompleks otvorenih bazena u sportsko-rekreativnoj zoni Podina, oko 1,5 kilometara od centra Sokobanje. Prostire se na oko 16.000 kvadratnih metara i u sezoni može da primi do 2.000 posetilaca.',
      'U kompleksu je šest bazena: poluolimpijski bazen od 25 metara, rekreativni bazen sa vodenim pečurkama, bazen sa toboganima i dečiji bazen sa vodenim atrakcijama. Tu su i ležaljke, suncobrani, bar sa pićem i prateći objekti — svlačionice, tuševi i toaleti.',
      'Sezona obično traje od sredine juna do početka septembra, a radno vreme se menja tokom leta. Cene ulaznica se menjaju iz godine u godinu, pa ih proverite na ulazu ili na zvaničnom sajtu pre dolaska. U julu i avgustu je najgušće; dolazak ujutru znači kraći red i bolje mesto.',
      'Za goste Podinaria ovo je najjednostavniji izlet: do akva parka se stiže za pet do deset minuta hoda, pa nema brige o parkingu ni o prevozu mokre dece.',
    ],
    highlights: [
      {
        title: 'Bazeni za sve uzraste',
        text: 'Poluolimpijski bazen za plivanje, rekreativni sa pečurkama i plićak za decu. Tobogani su najpopularniji deo kompleksa, posebno među tinejdžerima.',
      },
      {
        title: 'Bar i hlad',
        text: 'U centru kompleksa je bar sa pićem, a oko bazena su zelene površine i ležaljke. Hrana i piće se najčešće ne unose, pa računajte na kupovinu na licu mesta.',
      },
      {
        title: 'Noćno kupanje',
        text: 'Kompleks je osvetljen i povremeno organizuje večernje kupanje i događaje. Termine proverite lokalno — nisu svake nedelje isti.',
      },
      {
        title: 'Blizina smeštaja',
        text: 'Podinario je u mirnijem delu grada, ali dovoljno blizu da se do akva parka ide peške. Idealno za porodice koje žele da izbegnu gužvu u saobraćaju.',
      },
    ],
    practical: [
      { label: 'Sezona', value: 'oko sredine juna do početka septembra' },
      { label: 'Radno vreme', value: 'najčešće 10–19 h, menja se u avgustu' },
      { label: 'Cene', value: 'menjaju se godišnje; proverite na ulazu' },
      { label: 'Ponesite', value: 'Peškire, kupaće kostime, zaštitu od sunca, gotovinu' },
    ],
    image: akvaParkImage,
    cardImage: akvaParkCardImage,
    imageAlt: 'Akva park Podina u Sokobanji',
    related: ['sest-kace', 'sokograd', 'ripaljka'],
  },
  {
    slug: 'sest-kace',
    name: 'Šest Kace',
    navLabel: 'Šest Kace',
    tagline: 'Rečna plaža na Moravici, poznata po hladnoj vodi i stenama za skokove.',
    metaDescription:
      'Plaža Šest Kace na reci Moravici kod Sokobanje: kako stići, kakva je voda, za koga je plaža i kada doći da izbegnete gužvu.',
    distance: 'oko 1 km uzvodno od centra',
    duration: '1–3 sata',
    bestTime: 'jul–avgust',
    free: 'besplatan ulaz',
    intro: [
      'Šest Kace je jedno od šest uređenih kupališta na reci Moravici u Sokobanji. Nalazi se uzvodno od plaže Župan, u malom kanjonu u kojem je reka usekla stene koje podsećaju na kace — po njima je plaža i dobila ime.',
      'Voda je bistra i hladna, a dubina varira od plićaka do dubljih virova. Zbog visokih stena i prirodnih bazena, Šest Kace je popularno među mlađima i onima koji vole skokove u vodu. To istovremeno znači da nije najmirnije mesto za malu decu.',
      'Plaža je besplatna i bez sadržaja kao što su ležaljke ili spasioci. Ponesite peškir, vodu i obuću koja dobro drži na mokrom kamenu. Ako tražite hladovinu i mir, dođite pre podne ili u radni dan.',
    ],
    highlights: [
      {
        title: 'Prirodni bazeni',
        text: 'Reka je u ovom delu usekla nekoliko dubokih uvala između stena. Voda je hladnija nego u bazenima, što je pravo osveženje u avgustu.',
      },
      {
        title: 'Blizina centra',
        text: 'Plaža je na oko kilometar od centra, uzvodno od Župana. Može se doći peške, biciklom ili kolima, uz kratku šetnju do vode.',
      },
      {
        title: 'Skokovi i oprez',
        text: 'Stene su atraktivne za skokove, ali dno i dubina nisu svuda isti. Ne skačite na nepoznatom mestu i ne mešajte alkohol i skokove u vodu.',
      },
      {
        title: 'Ostale plaže',
        text: 'Uzvodno su Tri Kace, Džentlmen i Lepterija, a nizvodno Župan. Ako je Šest Kace puno, uvek postoji mirnija alternativa na istoj reci.',
      },
    ],
    practical: [
      { label: 'Pristup', value: 'Peške uz Moravicu ili autom do prilaza plaži' },
      { label: 'Voda', value: 'Bistra i hladna; dubina varira, nema spasioca' },
      { label: 'Ponesite', value: 'Peškire, vodu, obuću za mokro kamenje' },
      { label: 'Napomena', value: 'Nije idealno za malu decu bez nadzora' },
    ],
    image: sestKaceImage,
    imageAlt: 'Plaža Šest Kace na reci Moravici',
    related: ['akva-park', 'sokograd', 'ripaljka'],
  },
];

export const getAttraction = (slug: string) =>
  attractions.find((attraction) => attraction.slug === slug);

export const attractionPath = (slug: string) => `/sokobanja/atrakcije/${slug}/`;
