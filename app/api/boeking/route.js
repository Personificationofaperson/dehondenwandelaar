import { NextResponse } from "next/server"
import { gebruikVanRequest, supabaseAdmin, vandaagBE, plusDagen, beslisToken, adminAdressen } from "../../../lib/server"
import { nieuweAanvraagMail } from "../../../lib/mail-teksten"
import { stuurMail } from "../../../lib/mail"
import { bezetteDagen } from "../../../lib/google"
import { MIN_DAGEN_VOORAF, DIENSTEN_BOEKING, boekingLabel } from "../../../lib/intake-vragen"
import { beschikbareTijden } from "../../../lib/tijdsloten-db"
import { basisPrijs, toeslagVoor } from "../../../lib/tarief"

export async function POST(request) {
  const user = await gebruikVanRequest(request)
  if (!user) return NextResponse.json({ fout: "Niet ingelogd" }, { status: 401 })
  const { dagen, dienst, opmerking, duur: duurIn, starttijd: uurIn } = await request.json()
  if (!Array.isArray(dagen) || !dagen.length || dagen.length > 14) return NextResponse.json({ fout: "Kies 1 tot 14 dagen" }, { status: 400 })
  if (!DIENSTEN_BOEKING.some((d) => d.id === dienst)) return NextResponse.json({ fout: "Kies een dienst" }, { status: 400 })

  const duur = dienst === "wandeling" ? (Number(duurIn) === 60 ? 60 : 30) : null
  const starttijd = dienst === "wandeling" && /^\d{2}:\d{2}$/.test(uurIn || "") ? uurIn : null
  const vroegst = plusDagen(vandaagBE(), MIN_DAGEN_VOORAF)
  const uniek = [...new Set(dagen)].filter((d) => /^\d{4}-\d{2}-\d{2}$/.test(d))
  if (uniek.some((d) => d < vroegst)) {
    return NextResponse.json({ fout: "Je kan geen dag in het verleden aanvragen." }, { status: 400 })
  }
  if (starttijd) {
    const vrij = await beschikbareTijden(uniek, duur)
    if (uniek.some((d) => !vrij[d]?.includes(starttijd))) {
      return NextResponse.json({ fout: `${starttijd} is niet op alle gekozen dagen beschikbaar. Kies een ander uur.` }, { status: 409 })
    }
  }
  const db = supabaseAdmin()
  const bezet = new Set(await bezetteDagen(uniek[0], uniek[uniek.length - 1], uniek))
  const { data: bestaand } = await db.from("booking_requests").select("dag").eq("client_id", user.id).neq("status", "afgekeurd").in("dag", uniek)
  ;(bestaand || []).forEach((r) => bezet.add(r.dag))
  if (uniek.some((d) => bezet.has(d))) return NextResponse.json({ fout: "Een van de gekozen dagen is niet meer beschikbaar." }, { status: 409 })

  const { data: klant } = await db.from("clients").select("naam,email").eq("id", user.id).single()
  if (!klant) return NextResponse.json({ fout: "Geen klantaccount" }, { status: 403 })
  const { data: rijen, error } = await db.from("booking_requests")
    .insert(uniek.map((dag) => ({ client_id: user.id, dag, dienst, opmerking: opmerking?.slice(0, 500) || null, prijs: basisPrijs(dienst, duur), starttijd, duur, toeslag: toeslagVoor(dag, vandaagBE()) }))).select()
  if (error) return NextResponse.json({ fout: error.message }, { status: 500 })

  const site = request.headers.get("origin") || process.env.SITE_URL || "https://dehondenwandelaar.be"
  const dienstNaam = boekingLabel({ dienst, duur })
  await stuurMail({
    aan: adminAdressen(),
    ...nieuweAanvraagMail({
      klantNaam: klant.naam, dienstNaam, opmerking, geenUur: dienst === "wandeling" && !starttijd,
      dagen: rijen.map((r) => ({ dag: r.dag, tijd: r.starttijd, toeslag: r.toeslag, link: `${site}/beslis/${r.id}?t=${beslisToken(r.id)}` })),
    }),
  })
  return NextResponse.json({ ok: true, aantal: rijen.length })
}
