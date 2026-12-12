"use client"

import { RINGTWICE_URL, WHATSAPP_BERICHT, whatsappLink } from "../lib/prijzen"
import { track, EVENTS } from "../lib/analytics"

// Hoofdactie: een berichtje via WhatsApp. Tweede knop: meteen boeken via Ring Twice.
export default function CtaKnoppen({ plek, className = "", licht = false, gecentreerd = false }) {
  return (
    <div
      className={`flex flex-col gap-3 sm:flex-row sm:items-center ${
        gecentreerd ? "sm:justify-center" : ""
      } ${className}`}
    >
      <a
        href={whatsappLink(WHATSAPP_BERICHT)}
        target="_blank"
        rel="noopener noreferrer"
        onClick={() => track(EVENTS.CONTACT_KLIK, { plek, kanaal: "whatsapp" })}
        className="btn btn-primary"
      >
        Stuur een berichtje
      </a>
      <a
        href={RINGTWICE_URL}
        target="_blank"
        rel="noopener noreferrer"
        onClick={() => track(EVENTS.CONTACT_KLIK, { plek, kanaal: "ringtwice" })}
        className={`btn ${licht ? "btn-ghost-light" : "btn-outline"}`}
      >
        Boek via Ring Twice
      </a>
    </div>
  )
}
