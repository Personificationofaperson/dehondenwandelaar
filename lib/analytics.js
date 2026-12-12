// Meten gebeurt via Google Tag Manager. Elk event wordt in de dataLayer
// geduwd, waar je het in GTM oppikt met een trigger van het type
// "Aangepaste gebeurtenis" en doorstuurt naar GA4.
//
// Veilig aan te roepen: bestaat de dataLayer nog niet (adblocker, GTM nog aan
// het laden, server-side render) dan gebeurt er gewoon niets.

export function track(naam, parameters = {}) {
  if (typeof window === "undefined") return
  try {
    window.dataLayer = window.dataLayer || []
    window.dataLayer.push({ event: naam, ...parameters })
  } catch {
    // meten mag nooit de site breken
  }
}

// De events die op deze site gemeten worden:
//
//   contact_klik          er wordt doorgeklikt naar WhatsApp of Ring Twice
//                         (parameters: plek en kanaal)
//
// In GA4 markeer je `contact_klik` als sleutelgebeurtenis.
export const EVENTS = {
  CONTACT_KLIK: "contact_klik",
}
