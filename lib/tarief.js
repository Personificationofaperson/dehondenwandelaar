// Prijs en last-minute toeslag per afspraak. Pas bedragen aan in lib/prijzen.js.
import { DIENSTEN, TOESLAG_LAST_MINUTE, LAST_MINUTE_UREN, WANDELING_UUR_PRIJS } from "./prijzen"

const BASIS = {
  wandeling: DIENSTEN.find((d) => d.id === "wandeling").prijs,
  dagpakket: DIENSTEN.find((d) => d.id === "dagpakket-1").prijs,
}

export const basisPrijs = (dienst, duur) => (dienst === "wandeling" && duur === 60 ? WANDELING_UUR_PRIJS : BASIS[dienst] ?? 0)

// Toeslag als de dag minder dan 48 uur na vandaag valt (vandaag en morgen).
export function toeslagVoor(dag, vandaag) {
  const verschil = Math.round((Date.parse(`${dag}T00:00:00Z`) - Date.parse(`${vandaag}T00:00:00Z`)) / 86400000)
  return verschil < LAST_MINUTE_UREN / 24 ? TOESLAG_LAST_MINUTE : 0
}

// Totaal van een aanvraag, ook voor oudere rijen zonder opgeslagen prijs.
export const totaalVan = (a) => (a.prijs ?? basisPrijs(a.dienst, a.duur)) + (a.toeslag || 0)
