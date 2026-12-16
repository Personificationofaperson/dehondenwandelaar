// De intakevragen van het klantenportaal, overgenomen uit het Google Form
// "Hondenuitlaatservice - intake". De naam en het telefoonnummer van de klant
// (eerste vraag in het formulier) staan als vaste velden op het account.
// Per vraag: key (nooit meer wijzigen, hierop worden antwoorden bewaard),
// label, type (tekst, lang, datum, keuze, meer), uitleg, opties, anders (extra vrij veld).
export const VRAGEN = [
  {
    groep: "Jou en je hond",
    vragen: [
      { key: "adres", label: "Op welk adres haal ik je hond op?", type: "tekst", uitleg: "Straat, huisnummer en gemeente" },
      { key: "tweede_contact", label: "Gegevens van een tweede contactpersoon", type: "lang", uitleg: "Volledige naam en telefoonnummer" },
      { key: "hond_naam", label: "Wat is de naam van je hond?", type: "tekst" },
      { key: "hond_geboortedatum", label: "Wat is de geboortedatum van je hond?", type: "datum", uitleg: "Weet je die niet exact? Kies dan een benaderende datum." },
      { key: "hond_ras", label: "Welk ras is je hond?", type: "tekst" },
      { key: "geslacht", label: "Is je hond een reu of een teef?", type: "keuze", opties: ["Reu", "Teef"] },
      { key: "gesteriliseerd", label: "Is je hond gecastreerd of gesteriliseerd?", type: "keuze", opties: ["Ja", "Nee"] },
      { key: "chip", label: "Is je hond chipgeregistreerd?", type: "keuze", opties: ["Ja", "Nee", "Nog niet"] },
    ],
  },
  {
    groep: "Gezondheid",
    vragen: [
      { key: "dierenarts", label: "Gegevens van je dierenarts", type: "lang", uitleg: "Naam praktijk, exact adres en telefoonnummer" },
      { key: "vaccinaties", label: "Zijn de vaccinaties en de behandeling tegen vlooien, teken en wormen in orde?", type: "keuze", opties: ["Ja", "Nee", "Gedeeltelijk"] },
      { key: "medisch", label: "Zijn er medische aandachtspunten of allergieën?", type: "lang", uitleg: "Denk ook aan medicatie, een dieet of een kwetsbare plek." },
      { key: "noodgeval", label: "Wat moet ik doen bij een noodgeval?", type: "keuze", opties: ["Meteen met mijn hond naar mijn dierenarts", "Eerst jou bellen", "Eerst het tweede contact bellen"] },
    ],
  },
  {
    groep: "Karakter en gedrag",
    vragen: [
      { key: "karakter", label: "Wat is het karakter van je hond?", type: "lang", uitleg: "Bijvoorbeeld rustig, energiek, onzeker of enthousiast." },
      { key: "gedrag_wandelen", label: "Hoe gedraagt je hond zich tijdens het wandelen?", type: "meer", opties: ["Loopt ontspannen mee", "Mag en kan loslopen", "Zenuwachtig"], anders: true },
      {
        key: "reactie_honden", label: "Hoe reageert je hond op andere honden?", type: "lang",
        uitleg: "Vermeld ook of je hond al een aanvaring of gevecht heeft gehad, wat de aanleiding was en hoe hij daarna reageert. Is je hond niet gecastreerd? Beschrijf dan hoe hij reageert op andere honden in de buurt.",
      },
      {
        key: "reactie_andere_dingen", label: "Reageert je hond op andere dingen tijdens de wandeling?", type: "lang",
        uitleg: "Zoals katten, andere dieren, mensen, kinderen, fietsers of auto's. Noteer alles waar je hond op reageert of ongemakkelijk van wordt, en beschrijf de reactie.",
      },
      {
        key: "training", label: "Welke training heeft je hond gevolgd en welke commando's kent hij?", type: "lang",
        uitleg: "Welke methode werd gebruikt (beloning, clicker,...)? Komt hij goed terug als hij loslopt?",
      },
      { key: "motivatie", label: "Wat motiveert je hond het meeste?", type: "meer", opties: ["Snoepjes", "Aandacht (aaien bijvoorbeeld)", "Zijn/haar favoriete speeltje"], anders: true },
      { key: "voeding", label: "Mag ik snoepjes geven en zijn er voedingsregels?", type: "lang", uitleg: "Bijvoorbeeld welke snoepjes mogen, of dat er niets tussendoor mag.", verplicht: false },
      { key: "alleen_thuis", label: "Hoe reageert je hond als hij alleen thuis is?", type: "lang", uitleg: "Zoals blaffen, piepen, onrustig zijn of een ongelukje." },
      { key: "vermijden", label: "Zijn er plaatsen die ik moet vermijden?", type: "lang", uitleg: "Bijvoorbeeld omdat je hond ongemakkelijk wordt van veel kinderen of veel prikkels.", verplicht: false },
      { key: "wandelduur", label: "Hoe lang wandelen jullie zelf meestal met de hond?", type: "tekst" },
    ],
  },
  {
    groep: "Materiaal en wensen",
    vragen: [
      {
        key: "materiaal", label: "Welk materiaal is er en waar ligt het?", type: "lang",
        uitleg: "Leiband, halsband, snoepjes, poepzakjes en een handdoek voor nat weer. Het is handig als alles op dezelfde plaats ligt, dan hoef ik niet te zoeken :)",
      },
      { key: "wensen_wandeling", label: "Zijn er dingen die je absoluut wel of niet wilt dat ik doe voor, na of tijdens de wandeling?", type: "lang" },
    ],
  },
  {
    groep: "Ophalen en terugbrengen",
    vragen: [
      {
        key: "binnenkomen", label: "Hoe kom ik binnen wanneer ik je hond kom ophalen?", type: "lang",
        uitleg: "Laat je de sleutel ergens achter, is er een extra sleutel, moet ik rekening houden met iemand thuis of met de buren? Geef hier geen codes door, die bespreken we persoonlijk.",
      },
      { key: "wie_thuis", label: "Wie is er thuis wanneer de hond wordt opgehaald?", type: "meer", opties: ["Niemand", "Ikzelf", "Partner", "Kinderen", "Poetshulp/huishoudhulp/..."] },
      { key: "achterlaten", label: "Waar laat ik de hond achter na de wandeling?", type: "lang", uitleg: "Bijvoorbeeld in een aparte ruimte, in de bench of los in huis." },
    ],
  },
  {
    groep: "Praktisch",
    vragen: [
      { key: "wanneer", label: "Wanneer heb je hulp nodig?", type: "lang", uitleg: "Op welke tijdstippen en hoeveel dagen per week?" },
      {
        key: "fotos", label: "Mogen foto's van je hond online worden gebruikt?", type: "keuze",
        uitleg: "De foto's worden gedeeld vanuit de context van mijn uitlaatservice, bijvoorbeeld in de galerij van mijn platformen, op mijn website of op social media. Ik post mogelijk een leuke post over de wandeling en het karakter van je hond!",
        opties: ["Ja", "Nee", "Ja, mits de foto/post vooraf wordt goedgekeurd door mij"],
      },
      {
        key: "herkomst", label: "Hoe ben je bij mij terechtgekomen?", type: "keuze", verplicht: false, anders: true,
        opties: ["Suggestie van kennis/vriend/familie", "Via Google, maar ik weet niet meer exact hoe", "Google Mijn Bedrijf", "Via de Google zoekresultaten", "Ring Twice", "Pawshake", "Rover"],
      },
      { key: "ring_twice", label: "Heb je al ooit met Ring Twice gewerkt?", type: "keuze", opties: ["Ja", "Nee", "Lang geleden"], verplicht: false },
      { key: "extra_info", label: "Is er nog bijkomende informatie die je wilt delen?", type: "lang", verplicht: false },
    ],
  },
]

export const ALLE_VRAGEN = VRAGEN.flatMap((g) => g.vragen)
export const GELDIGE_KEYS = new Set(ALLE_VRAGEN.map((v) => v.key))
// Vragen die in het formulier niet verplicht waren, tellen niet mee als 'nog aan te vullen'.
export const VERPLICHTE_VRAGEN = ALLE_VRAGEN.filter((v) => v.verplicht !== false)

export const BOEKING_KEUZES = [
  { id: "wandeling-30", dienst: "wandeling", duur: 30, label: "Wandeling van 30 minuten" },
  { id: "wandeling-60", dienst: "wandeling", duur: 60, label: "Wandeling van 1 uur" },
  { id: "dagpakket", dienst: "dagpakket", duur: null, label: "Dagpakket, twee bezoeken van 45 minuten" },
]
export const boekingLabel = (a) =>
  a.dienst === "dagpakket" ? BOEKING_KEUZES[2].label : a.duur === 60 ? BOEKING_KEUZES[1].label : BOEKING_KEUZES[0].label

export const DIENSTEN_BOEKING = [
  { id: "wandeling", label: "Wandeling van 30 minuten" },
  { id: "dagpakket", label: "Dagpakket, twee bezoeken van 45 minuten" },
]

// Vroegste dag die een klant kan aanvragen (0 = vandaag, met toeslag op dezelfde dag).
export const MIN_DAGEN_VOORAF = 0
