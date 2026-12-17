import { NextResponse } from "next/server"
import { supabaseAdmin, gebruikVanRequest, geldigVoorstelToken, adminAdressen } from "../../../lib/server"
import { totaalVan } from "../../../lib/tarief"
import { beslissingMail, tellerMail, voorstelAntwoordMail } from "../../../lib/mail-teksten"
import { stuurMail } from "../../../lib/mail"
import { maakAgendaItem } from "../../../lib/google"
import { boekingLabel } from "../../../lib/intake-vragen"

async function laad(id) {
  const { data } = await supabaseAdmin().from("booking_requests").select("*, clients(naam,email)").eq("id", id).single()
  return data
}
const datumTekst = (dag) => new Date(`${dag}T12:00:00Z`).toLocaleDateString("nl-BE", { weekday: "long", day: "numeric", month: "long", timeZone: "Europe/Brussels" })

// De klant ziet het voorstel via de link uit de mail.
export async function GET(request) {
  const u = new URL(request.url)
  const id = u.searchParams.get("id")
  if (!geldigVoorstelToken(id, u.searchParams.get("t"))) return NextResponse.json({ fout: "Ongeldige link" }, { status: 403 })
  const r = await laad(id)
  if (!r) return NextResponse.json({ fout: "Aanvraag niet gevonden" }, { status: 404 })
  return NextResponse.json({ aanvraag: { id: r.id, dag: r.dag, starttijd: r.starttijd, oorspronkelijke_tijd: r.oorspronkelijke_tijd, status: r.status, dienst: r.dienst, duur: r.duur, naam: r.clients?.naam } })
}

// De klant antwoordt: "ja" of "nee", via de link of ingelogd in de persoonlijke omgeving.
export async function POST(request) {
  const { id, t, actie } = await request.json()
  if (!["ja", "nee"].includes(actie)) return NextResponse.json({ fout: "Ongeldige actie" }, { status: 400 })
  const r = await laad(id)
  if (!r) return NextResponse.json({ fout: "Aanvraag niet gevonden" }, { status: 404 })
  const user = geldigVoorstelToken(id, t) ? null : await gebruikVanRequest(request)
  if (!geldigVoorstelToken(id, t) && user?.id !== r.client_id) return NextResponse.json({ fout: "Geen toegang" }, { status: 403 })
  if (r.status !== "voorstel") return NextResponse.json({ fout: "Dit voorstel is al beantwoord of ingetrokken", status: r.status }, { status: 409 })

  const db = supabaseAdmin()
  const akkoord = actie === "ja"
  let eventId = null
  if (akkoord) {
    eventId = await maakAgendaItem({
      dag: r.dag,
      titel: `Hondenwandelaar: ${r.clients.naam}`,
      beschrijving: `${boekingLabel(r)} om ${r.starttijd}${r.opmerking ? `\nOpmerking klant: ${r.opmerking}` : ""}`,
    })
  }
  await db.from("booking_requests").update({
    status: akkoord ? "goedgekeurd" : "afgekeurd", calendar_event_id: eventId, beslist_op: new Date().toISOString(),
  }).eq("id", id).eq("status", "voorstel")

  const datum = datumTekst(r.dag)
  await stuurMail({ aan: adminAdressen(), ...voorstelAntwoordMail({ klantNaam: r.clients.naam, datum, tijd: r.starttijd, akkoord }) })
  if (akkoord) {
    await stuurMail({ aan: r.clients.email, ...beslissingMail({ goed: true, naam: r.clients.naam.split(" ")[0], datum: `${datum} om ${r.starttijd}`, dienstNaam: boekingLabel(r) }) })
    const { data: open } = await db.from("booking_requests").select("*").eq("client_id", r.client_id).eq("status", "goedgekeurd").eq("afgerekend", false)
    if (open?.length && open.length % 10 === 0) {
      await stuurMail({ aan: adminAdressen(), ...tellerMail({ klantNaam: r.clients.naam, aantal: open.length, bedrag: open.reduce((s, a) => s + totaalVan(a), 0) }) })
    }
  }
  return NextResponse.json({ ok: true, status: akkoord ? "goedgekeurd" : "afgekeurd" })
}
