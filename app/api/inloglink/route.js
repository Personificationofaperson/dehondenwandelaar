import { NextResponse } from "next/server"
import { supabaseAdmin } from "../../../lib/server"
import { stuurMail } from "../../../lib/mail"

// Stuurt een inloglink via onze eigen mail. Altijd hetzelfde antwoord, zodat niemand kan nagaan wie klant is.
export async function POST(request) {
  const { email, terugNaar, doel } = await request.json().catch(() => ({}))
  const adres = String(email || "").trim().toLowerCase()
  const pad = terugNaar === "/beheer" ? "/beheer" : "/account"
  if (!adres) return NextResponse.json({ ok: true })
  const db = supabaseAdmin()
  const admin = (process.env.ADMIN_EMAIL || process.env.CONTACT_EMAIL || "").trim().toLowerCase()

  let toegestaan = false
  if (adres === admin) {
    toegestaan = true
  } else {
    const { data } = await db.from("clients").select("id").eq("email", adres).maybeSingle()
    toegestaan = Boolean(data)
  }
  if (!toegestaan) return NextResponse.json({ ok: true })

  const origin = request.headers.get("origin") || process.env.SITE_URL || "https://dehondenwandelaar.be"
  const { data, error } = await db.auth.admin.generateLink({
    type: "magiclink",
    email: adres,
    options: { redirectTo: `${origin}${pad}` },
  })
  const token = data?.properties?.hashed_token
  if (error || !token) return NextResponse.json({ ok: true })
  // Korte link op onze eigen website, de bevestiging gebeurt op de pagina zelf.
  const v = data.properties.verification_type === "signup" ? "s" : "m"
  const link = `${origin}/inloggen/${pad === "/beheer" ? "b" : "a"}${v}${token}`

  await stuurMail({
    aan: adres,
    onderwerp: doel === "eerste" ? "Activeer je account bij De Hondenwandelaar" : "Kies een nieuw wachtwoord voor De Hondenwandelaar",
    tekst: doel === "eerste"
      ? `Hoi,\n\nLeuk dat we hebben kennisgemaakt! Met deze knop activeer je je account en kies je je wachtwoord:\n\nActiveer je account: ${link}\n\nDe link werkt één keer en is een uur geldig. Heb je dit niet aangevraagd? Dan mag je deze mail negeren.\n\nKimberly\nDe Hondenwandelaar`
      : `Hoi,\n\nMet deze knop kies je een nieuw wachtwoord:\n\nKies een nieuw wachtwoord: ${link}\n\nDe link werkt één keer en is een uur geldig. Heb je dit niet aangevraagd? Dan mag je deze mail negeren.\n\nDe Hondenwandelaar`,
  })
  return NextResponse.json({ ok: true })
}
