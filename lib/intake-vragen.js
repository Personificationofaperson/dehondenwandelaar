// De intakevragen van het klantenportaal, overgenomen uit het Google Form
// "Hondenuitlaatservice - intake". De naam en het telefoonnummer van de klant
// (eerste vraag in het formulier) staan als vaste velden op het account.
// Per vraag: key (nooit meer wijzigen, hierop worden antwoorden bewaard),
// label, type (tekst, lang, keuze, meer), uitleg, opties, anders (extra vrij veld).
export const VRAGEN = [
  {
    "groep": "Contactgegevens",
    "vragen": [
      {
        "key": "hond_naam",
        "label": "Wat is de naam van je hond?",
        "type": "tekst"
      },
      {
        "key": "dierenarts",
        "label": "Vul hier de gegevens in van je dierenarts",
        "type": "lang",
        "uitleg": "Naam praktijk, exacte adres, telefoonnummer"
      },
      {
        "key": "tweede_contact",
        "label": "Vul hier de gegevens in van een tweede contactpersoon",
        "type": "lang",
        "uitleg": "Telefoonnummer en volledige naam"
      },
      {
        "key": "chip",
        "label": "Is de hond chipgeregistreerd?",
        "type": "keuze",
        "opties": [
          "Ja",
          "Nee",
          "Nog niet"
        ]
      }
    ]
  },
  {
    "groep": "Het karakter van je hond",
    "vragen": [
      {
        "key": "karakter",
        "label": "Wat is het karakter van je hond? (rustig, energiek, onzeker, enthousiast,...)",
        "type": "lang"
      },
      {
        "key": "leeftijd_ras",
        "label": "Leeftijd en ras van je hond",
        "type": "tekst"
      },
      {
        "key": "geslacht",
        "label": "Wat is het geslacht van je hond en is hij/zij gesteriliseerd/gecastreerd?",
        "type": "tekst"
      },
      {
        "key": "niet_gecastreerd_reactie",
        "label": "Indien je hond niet is gecastreerd: hoe reageert hij op andere honden in de buurt?",
        "type": "lang",
        "verplicht": false
      },
      {
        "key": "gedrag_wandelen",
        "label": "Hoe gedraagt je hond zich tijdens het wandelen?",
        "type": "meer",
        "opties": [
          "Loopt ontspannen mee",
          "Mag en kan loslopen",
          "Zenuwachtig"
        ],
        "anders": true
      },
      {
        "key": "training",
        "label": "Heeft je hond een training gevolgd? Zo ja, welke methode werd gebruikt (beloning, clicker,...)?",
        "type": "lang"
      },
      {
        "key": "reactie_honden",
        "label": "Hoe reageert je hond op andere honden?",
        "type": "lang",
        "uitleg": "Vermeld ook dingen zoals: Of je hond al ooit een aanvaring/gevecht gehad heeft met een andere hond. Zo ja, wat was de aanleiding en hoe reageert hij hierdoor op andere honden?"
      },
      {
        "key": "reactie_andere_dingen",
        "label": "Reageert je hond op andere dingen tijdens de wandeling zoals katten, andere dieren, mensen/kinderen, fietsers, auto's?",
        "type": "lang",
        "uitleg": "Noteer alles waar je hond op reageert of een beetje ongemakkelijk vindt en beschrijf ook de reactie."
      },
      {
        "key": "commandos",
        "label": "Welke commando's kent je hond?",
        "type": "lang"
      },
      {
        "key": "motivatie",
        "label": "Wat motiveert je hond het meeste?",
        "type": "meer",
        "opties": [
          "Snoepjes",
          "Aandacht (aaien bijvoorbeeld)",
          "Zijn/haar favoriete speeltje"
        ],
        "anders": true
      },
      {
        "key": "vermijden",
        "label": "Zijn er plaatsen die ik moet vermijden?",
        "type": "lang",
        "uitleg": "Bijvoorbeeld omdat je hond ongemakkelijk wordt van bepaalde omgevingen (veel kinderen, veel prikkels, etc.)",
        "verplicht": false
      },
      {
        "key": "wandelduur",
        "label": "Hoe lang wandelen jullie zelf meestal met de hond?",
        "type": "tekst"
      }
    ]
  },
  {
    "groep": "Wat is er ter beschikking?",
    "vragen": [
      {
        "key": "materiaal_aanwezig",
        "label": "Heb je leiband, halsband, snoepjes en poepzakjes ter beschikking?",
        "type": "tekst"
      },
      {
        "key": "materiaal_plaats",
        "label": "Waar ligt het materiaal (handdoek bij nat weer, snoepjes, leiband, halsband, poepzakjes)?",
        "type": "lang",
        "uitleg": "Bij voorkeur ligt dit allemaal op eenzelfde plaats. Dat is duidelijk, en dan moet ik niet gaan zoeken naar het materiaal :)"
      },
      {
        "key": "wensen_wandeling",
        "label": "Zijn er dingen die je absoluut wel/niet wilt dat ik doe voor/na/tijdens de wandeling?",
        "type": "lang"
      }
    ]
  },
  {
    "groep": "Praktische regeling rond ophalen/terugbrengen hond",
    "vragen": [
      {
        "key": "binnenkomen",
        "label": "Hoe wil je dat ik binnenkom wanneer ik de hond ophaal voor een wandeling (laat je de sleutel ergens achter, heb je een extra sleutel, moet ik rekening houden met iemand thuis of de buren,...?)",
        "type": "lang"
      },
      {
        "key": "wie_thuis",
        "label": "Wie is er thuis wanneer de hond wordt opgehaald?",
        "type": "meer",
        "opties": [
          "Niemand",
          "Ikzelf",
          "Partner",
          "Kinderen",
          "Poetshulp/huishoudhulp/..."
        ]
      },
      {
        "key": "achterlaten",
        "label": "Waar wordt de hond achtergelaten na de wandeling?",
        "type": "lang",
        "uitleg": "Bijvoorbeeld: in een aparte ruimte, in de bench of mag los rondlopen in huis,..."
      }
    ]
  },
  {
    "groep": "Medische aandachtspunten",
    "vragen": [
      {
        "key": "allergieen",
        "label": "Heeft hij/zij allergieën?",
        "type": "lang"
      },
      {
        "key": "medisch",
        "label": "Zijn er medische aandachtspunten?",
        "type": "lang"
      }
    ]
  },
  {
    "groep": "Praktisch algemeen",
    "vragen": [
      {
        "key": "tijdstippen",
        "label": "Op welke tijdstippen heb je hulp nodig?",
        "type": "lang"
      },
      {
        "key": "dagen_per_week",
        "label": "Hoeveel dagen per week heb je hulp nodig?",
        "type": "lang"
      },
      {
        "key": "extra_info",
        "label": "Is er nog bijkomende informatie die je wilt delen?",
        "type": "lang",
        "verplicht": false
      },
      {
        "key": "fotos",
        "label": "Mogen foto's van je hond online worden gebruikt?",
        "type": "keuze",
        "uitleg": "De foto's worden gedeeld vanuit de context van mijn uitlaatservice. Dit kunnen foto's zijn in de galerij van mijn dienstverleningplatforms, website of socialmediakanalen. Op social media post ik mogelijk een leuke post over de wandeling en het karakter van je hond!",
        "opties": [
          "Ja",
          "Nee",
          "Ja, mits de foto/post vooraf wordt goedgekeurd door mij"
        ]
      },
      {
        "key": "herkomst",
        "label": "Hoe ben je bij mij terechtgekomen?",
        "type": "keuze",
        "opties": [
          "Suggestie van kennis/vriend/familie",
          "Via Google, maar ik weet niet meer exact hoe",
          "Google Mijn Bedrijf",
          "Via de Google zoekresultaten",
          "Ring Twice",
          "Pawshake",
          "Rover"
        ],
        "anders": true,
        "verplicht": false
      },
      {
        "key": "ring_twice",
        "label": "Heb je al ooit met Ring Twice gewerkt?",
        "type": "keuze",
        "opties": [
          "Ja",
          "Nee",
          "Lang geleden"
        ],
        "verplicht": false
      }
    ]
  }
]

export const ALLE_VRAGEN = VRAGEN.flatMap((g) => g.vragen)
export const GELDIGE_KEYS = new Set(ALLE_VRAGEN.map((v) => v.key))
// Vragen die in het formulier niet verplicht waren, tellen niet mee als 'nog aan te vullen'.
export const VERPLICHTE_VRAGEN = ALLE_VRAGEN.filter((v) => v.verplicht !== false)

export const DIENSTEN_BOEKING = [
  { id: "wandeling", label: "Wandeling van 30 minuten" },
  { id: "dagpakket", label: "Dagpakket, twee bezoeken van 45 minuten" },
]

// Nieuwe momenten minstens zoveel dagen vooraf aanvragen.
export const MIN_DAGEN_VOORAF = 7
