import { NextResponse } from "next/server"
import { supabaseAdmin, geldigBeslisToken, eisAdmin } from "../../../lib/server"
import { stuurMail } from "../../../lib/mail"
import { maakAgendaItem } from "../../../lib/google"
import { DIENSTEN_BOEKING } from "../../../lib/intake-vragen"

async function laad(id) {
  const { data } = await supabaseAdmin().from("booking_requests").select("*, clients(naam,email)").eq("id", id).single()
  return data
}

// Details tonen op de goedkeurpagina (via de link uit de mail).
export async function GET(request) {
  const u = new URL(request.url)
  const id = u.searchParams.get("id")
  if (!geldigBeslisToken(id, u.searchParams.get("t"))) return NextResponse.json({ fout: "Ongeldige link" }, { status: 403 })
  const r = await laad(id)
  if (!r) return NextResponse.json({ fout: "Aanvraag niet gevonden" }, { status: 404 })
  return NextResponse.json({ aanvraag: r })
}

// Goed- of afkeuren: via de link uit de mail of via de beheerpagina.
export async function POST(request) {
  const { id, t, actie } = await request.json()
  if (!geldigBeslisToken(id, t) && !(await eisAdmin(request))) return NextResponse.json({ fout: "Geen toegang" }, { status: 403 })
  if (!["goed", "af"].includes(actie)) return NextResponse.json({ fout: "Ongeldige actie" }, { status: 400 })
  const r = await laad(id)
  if (!r) return NextResponse.json({ fout: "Aanvraag niet gevonden" }, { status: 404 })
  if (r.status !== "wacht") return NextResponse.json({ fout: "Deze aanvraag is al beantwoord", status: r.status }, { status: 409 })

  const dienstNaam = DIENSTEN_BOEKING.find((d) => d.id === r.dienst)?.label || r.dienst
  let eventId = null
  if (actie === "goed") {
    eventId = await maakAgendaItem({
      dag: r.dag,
      titel: `Hondenwandelaar: ${r.clients.naam}`,
      beschrijving: `${dienstNaam}${r.opmerking ? `\nOpmerking klant: ${r.opmerking}` : ""}`,
    })
  }
  await supabaseAdmin().from("booking_requests").update({
    status: actie === "goed" ? "goedgekeurd" : "afgekeurd", calendar_event_id: eventId, beslist_op: new Date().toISOString(),
  }).eq("id", id)

  const datum = new Date(`${r.dag}T12:00:00Z`).toLocaleDateString("nl-BE", { weekday: "long", day: "numeric", month: "long", timeZone: "Europe/Brussels" })
  const naam = r.clients.naam.split(" ")[0]
  await stuurMail({
    aan: r.clients.email,
    onderwerp: actie === "goed" ? `Bevestigd: ${datum}` : `Je aanvraag voor ${datum}`,
    tekst:
      actie === "goed"
        ? `Hoi ${naam},\n\nGoed nieuws, ik heb je aanvraag voor ${datum} bevestigd (${dienstNaam}).\n\nTot dan!\nKimberly\nDe Hondenwandelaar`
        : `Hoi ${naam},\n\nHelaas lukt het niet om je aanvraag voor ${datum} te bevestigen. Kies gerust een andere dag in je persoonlijke omgeving, of laat het me weten, dan zoeken we samen iets.\n\nKimberly\nDe Hondenwandelaar`,
  })
  return NextResponse.json({ ok: true, status: actie === "goed" ? "goedgekeurd" : "afgekeurd", agenda: Boolean(eventId) })
}
