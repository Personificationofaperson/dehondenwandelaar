import { NextResponse } from "next/server"
import { gebruikVanRequest, supabaseAdmin, vandaagBE, plusDagen, beslisToken, adminAdressen } from "../../../lib/server"
import { nieuweAanvraagMail } from "../../../lib/mail-teksten"
import { stuurMail } from "../../../lib/mail"
import { bezetteDagen } from "../../../lib/google"
import { MIN_DAGEN_VOORAF, DIENSTEN_BOEKING, boekingLabel } from "../../../lib/intake-vragen"
import { beschikbareTijden } from "../../../lib/tijdsloten-db"
import { basisPrijs, verdeelToeslag } from "../../../lib/tarief"
import { gratisOver } from "../../../lib/tegoed"

export async function POST(request) {
  const user = await gebruikVanRequest(request)
  if (!user) return NextResponse.json({ fout: "Niet ingelogd" }, { status: 401 })
  const { dagen, dienst, opmerking, duur: duurIn, tijden: tijdenIn } = await request.json()
  if (!Array.isArray(dagen) || !dagen.length || dagen.length > 14) return NextResponse.json({ fout: "Kies 1 tot 14 dagen" }, { status: 400 })
  if (!DIENSTEN_BOEKING.some((d) => d.id === dienst)) return NextResponse.json({ fout: "Kies een dienst" }, { status: 400 })

  const duur = dienst === "wandeling" ? (Number(duurIn) === 60 ? 60 : 30) : null
  const vroegst = plusDagen(vandaagBE(), MIN_DAGEN_VOORAF)
  const uniek = [...new Set(dagen)].filter((d) => /^\d{4}-\d{2}-\d{2}$/.test(d))
  if (uniek.some((d) => d < vroegst)) {
    return NextResponse.json({ fout: "Je kan geen dag in het verleden aanvragen." }, { status: 400 })
  }
  // Per dag een eigen uur (of geen voorkeur).
  const uurVan = (d) => {
    const t = tijdenIn?.[d]
    return dienst === "wandeling" && /^\d{2}:\d{2}$/.test(t || "") ? t : null
  }
  if (uniek.some((d) => uurVan(d))) {
    const vrij = await beschikbareTijden(uniek, duur)
    const slecht = uniek.find((d) => uurVan(d) && !vrij[d]?.includes(uurVan(d)))
    if (slecht) return NextResponse.json({ fout: `${uurVan(slecht)} is op ${slecht} niet meer vrij. Kies een ander uur.` }, { status: 409 })
  }
  const db = supabaseAdmin()
  const bezet = new Set(await bezetteDagen(uniek[0], uniek[uniek.length - 1], uniek))
  const { data: bestaand } = await db.from("booking_requests").select("dag").eq("client_id", user.id).neq("status", "afgekeurd").in("dag", uniek)
  ;(bestaand || []).forEach((r) => bezet.add(r.dag))
  if (uniek.some((d) => bezet.has(d))) return NextResponse.json({ fout: "Een van de gekozen dagen is niet meer beschikbaar." }, { status: 409 })

  const { data: klant } = await db.from("clients").select("naam,email").eq("id", user.id).single()
  if (!klant) return NextResponse.json({ fout: "Geen klantaccount" }, { status: 403 })
  const toeslagen = verdeelToeslag(uniek, vandaagBE(), await gratisOver(db, user.id))
  const { data: rijen, error } = await db.from("booking_requests")
    .insert(uniek.map((dag) => ({ client_id: user.id, dag, dienst, opmerking: opmerking?.slice(0, 500) || null, prijs: basisPrijs(dienst, duur), starttijd: uurVan(dag), duur, toeslag: toeslagen[dag].toeslag, toeslag_gratis: toeslagen[dag].gratis }))).select()
  if (error) return NextResponse.json({ fout: error.message }, { status: 500 })

  const site = request.headers.get("origin") || process.env.SITE_URL || "https://dehondenwandelaar.be"
  const dienstNaam = boekingLabel({ dienst, duur })
  await stuurMail({
    aan: adminAdressen(),
    ...nieuweAanvraagMail({
      klantNaam: klant.naam, dienstNaam, opmerking,
      dagen: rijen.map((r) => ({ dag: r.dag, tijd: r.starttijd, geenUur: dienst === "wandeling" && !r.starttijd, toeslag: r.toeslag, gratis: r.toeslag_gratis, link: `${site}/beslis/${r.id}?t=${beslisToken(r.id)}` })),
    }),
  })
  return NextResponse.json({ ok: true, aantal: rijen.length })
}
