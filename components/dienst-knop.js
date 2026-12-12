"use client"

import { whatsappLink } from "../lib/prijzen"
import { track, EVENTS } from "../lib/analytics"

export default function DienstKnop({ dienstId, label, dienstNaam }) {
  const bericht = `Hoi Kimberly! Ik heb interesse in ${dienstNaam}. Kunnen we kennismaken?`
  return (
    <a
      href={whatsappLink(bericht)}
      target="_blank"
      rel="noopener noreferrer"
      onClick={() => track(EVENTS.CONTACT_KLIK, { plek: "diensten", dienst: dienstId, kanaal: "whatsapp" })}
      className="btn btn-outline mt-auto w-full"
    >
      {label}
    </a>
  )
}
