import { NextResponse } from "next/server"
import { supabaseAdmin } from "../../../lib/server"
import { stuurMail } from "../../../lib/mail"

// Stuurt een inloglink via onze eigen mail. Altijd hetzelfde antwoord, zodat niemand kan nagaan wie klant is.
export async function POST(request) {
  const { email, terugNaar } = await request.json().catch(() => ({}))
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
  const link = `${origin}/inloggen?t=${token}&v=${v}&n=${pad === "/beheer" ? "beheer" : "account"}`

  await stuurMail({
    aan: adres,
    onderwerp: "Je inloglink voor De Hondenwandelaar",
    tekst: `Hoi,\n\nMet deze link log je in op je persoonlijke omgeving:\n\n${link}\n\nDe link werkt één keer en is een uur geldig. Heb je geen inlog aangevraagd? Dan mag je deze mail negeren.\n\nDe Hondenwandelaar`,
  })
  return NextResponse.json({ ok: true })
}
