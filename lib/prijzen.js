// Eén bron van waarheid voor alle prijzen op de site.
// Pas hier aan, dan volgen de dienstenkaarten en de prijzenpagina automatisch.

export const DIENSTEN = [
  {
    id: "wandeling",
    naam: "Wandeling",
    korteNaam: "Wandeling 30 min",
    prijs: 17,
    eenheid: "per wandeling",
    duur: "30 min",
  },
  {
    id: "dagpakket-1",
    naam: "Dagpakket",
    korteNaam: "Dagpakket 1 dag",
    prijs: 50,
    eenheid: "per dag",
    duur: "2 × 45 min",
  },
]

// Maximaal twee honden, en alleen als hun karakters bij elkaar passen.
// Dat blijkt tijdens de kennismaking.
export const HONDEN_OPTIES = [
  { aantal: 1, naam: "1 hond", meerprijs: 0 },
  { aantal: 2, naam: "2 honden", meerprijs: 5 },
]

// Werkgebied in kilometer rond Dilsen-Stokkem. Tot STRAAL_KM zijn alle prijzen
// inclusief verplaatsing. Van STRAAL_KM tot MAX_KM komt er een vaste toeslag bij.
export const STRAAL_KM = 5
export const MAX_KM = 10
export const TOESLAG_KM = 5

// Aanvraag op dezelfde dag (minder dan 24 uur vooraf), enkel voor honden die ik al ken
// (kennismaking is dan al gebeurd).
export const TOESLAG_LAST_MINUTE = 5
export const LAST_MINUTE_UREN = 24

// Zoveel last-minute aanvragen krijgt elke nieuwe klant zonder toeslag.
export const GRATIS_LAST_MINUTE = 2

// Wandeling van een uur (de wandeling van 30 minuten staat bij DIENSTEN).
export const WANDELING_UUR_PRIJS = 24

export function euro(bedrag) {
  return new Intl.NumberFormat("nl-BE", {
    style: "currency",
    currency: "EUR",
    minimumFractionDigits: Number.isInteger(bedrag) ? 0 : 2,
  }).format(bedrag)
}

// Zichtbaar op de pagina en in het schema. Google wil naam, adres en
// telefoonnummer letterlijk op de site zien staan voor lokale resultaten.
export const TELEFOON_WEERGAVE = "0468 58 49 98"
export const TELEFOON_LINK = "+32468584998"
export const WHATSAPP_NUMMER = "32468584998"
export const RINGTWICE_URL = "https://ringtwice.be/nl/listworkers/495768-kimberly-v"

export function whatsappLink(tekst) {
  return `https://wa.me/${WHATSAPP_NUMMER}?text=${encodeURIComponent(tekst)}`
}

// Eén vaste openingszin voor elke WhatsApp-knop op de site, zonder invulvelden
// zodat de bezoeker alleen nog op verzenden hoeft te drukken.
export const WHATSAPP_BERICHT =
  "Hoi Kimberly! Ik zoek een hondenuitlaatservice voor mijn hond. Kunnen we kennismaken?"
