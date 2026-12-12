"use client"

import { RINGTWICE_URL, WHATSAPP_BERICHT, whatsappLink } from "../lib/prijzen"
import { track, EVENTS } from "../lib/analytics"

// Eén hoofdactie op de hele site: een berichtje via WhatsApp. Ring Twice blijft
// beschikbaar als kleine tweede optie voor wie liever meteen boekt.
export default function CtaKnoppen({ plek, className = "", licht = false }) {
  return (
    <div className={`flex flex-col gap-3 ${className}`}>
      <a
        href={whatsappLink(WHATSAPP_BERICHT)}
        target="_blank"
        rel="noopener noreferrer"
        onClick={() => track(EVENTS.CONTACT_KLIK, { plek, kanaal: "whatsapp" })}
        className="btn btn-primary sm:self-start"
      >
        Stuur een berichtje
      </a>
      <a
        href={RINGTWICE_URL}
        target="_blank"
        rel="noopener noreferrer"
        onClick={() => track(EVENTS.CONTACT_KLIK, { plek, kanaal: "ringtwice" })}
        className={`text-[15px] font-bold underline underline-offset-4 ${
          licht ? "text-moss-text" : "text-accent"
        }`}
      >
        Liever meteen een gratis kennismaking boeken via Ring Twice?
      </a>
    </div>
  )
}
