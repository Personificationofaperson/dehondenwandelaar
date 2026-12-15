import { NextResponse } from "next/server"
import { gebruikVanRequest, supabaseAdmin, vandaagBE, plusDagen, beslisToken } from "../../../lib/server"
import { stuurMail } from "../../../lib/mail"
import { bezetteDagen } from "../../../lib/google"
import { MIN_DAGEN_VOORAF, DIENSTEN_BOEKING } from "../../../lib/intake-vragen"

export async function POST(request) {
  const user = await gebruikVanRequest(request)
  if (!user) return NextResponse.json({ fout: "Niet ingelogd" }, { status: 401 })
  const { dagen, dienst, opmerking } = await request.json()
  if (!Array.isArray(dagen) || !dagen.length || dagen.length > 14) return NextResponse.json({ fout: "Kies 1 tot 14 dagen" }, { status: 400 })
  if (!DIENSTEN_BOEKING.some((d) => d.id === dienst)) return NextResponse.json({ fout: "Kies een dienst" }, { status: 400 })

  const vroegst = plusDagen(vandaagBE(), MIN_DAGEN_VOORAF)
  const uniek = [...new Set(dagen)].filter((d) => /^\d{4}-\d{2}-\d{2}$/.test(d))
  if (uniek.some((d) => d < vroegst)) {
    return NextResponse.json({ fout: `Nieuwe momenten boek je minstens ${MIN_DAGEN_VOORAF} dagen vooraf.` }, { status: 400 })
  }
  const db = supabaseAdmin()
  const bezet = new Set(await bezetteDagen(uniek[0], uniek[uniek.length - 1], uniek))
  const { data: bestaand } = await db.from("booking_requests").select("dag").eq("client_id", user.id).neq("status", "afgekeurd").in("dag", uniek)
  ;(bestaand || []).forEach((r) => bezet.add(r.dag))
  if (uniek.some((d) => bezet.has(d))) return NextResponse.json({ fout: "Een van de gekozen dagen is niet meer beschikbaar." }, { status: 409 })

  const { data: klant } = await db.from("clients").select("naam,email").eq("id", user.id).single()
  if (!klant) return NextResponse.json({ fout: "Geen klantaccount" }, { status: 403 })
  const { data: rijen, error } = await db.from("booking_requests")
    .insert(uniek.map((dag) => ({ client_id: user.id, dag, dienst, opmerking: opmerking?.slice(0, 500) || null }))).select()
  if (error) return NextResponse.json({ fout: error.message }, { status: 500 })

  const site = request.headers.get("origin") || process.env.SITE_URL || "https://dehondenwandelaar.be"
  const dienstNaam = DIENSTEN_BOEKING.find((d) => d.id === dienst).label
  await stuurMail({
    aan: process.env.ADMIN_EMAIL || process.env.CONTACT_EMAIL,
    onderwerp: `Nieuwe aanvraag van ${klant.naam}`,
    tekst: `${klant.naam} vraagt ${rijen.length === 1 ? "een dag" : `${rijen.length} dagen`} aan (${dienstNaam}).${opmerking ? `\n\nOpmerking: ${opmerking}` : ""}\n\n${rijen
      .map((r) => `${r.dag}: ${site}/beslis/${r.id}?t=${beslisToken(r.id)}`)
      .join("\n")}\n\nOpen een link om goed te keuren of af te keuren.`,
  })
  return NextResponse.json({ ok: true, aantal: rijen.length })
}
