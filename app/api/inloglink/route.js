import { NextResponse } from "next/server"
import { supabaseAdmin, adminAdressen } from "../../../lib/server"
import { activatieMail, wachtwoordVergetenMail } from "../../../lib/mail-teksten"
import { stuurMail } from "../../../lib/mail"

// Stuurt een inloglink via onze eigen mail. Altijd hetzelfde antwoord, zodat niemand kan nagaan wie klant is.
export async function POST(request) {
  const { email, terugNaar, doel } = await request.json().catch(() => ({}))
  const adres = String(email || "").trim().toLowerCase()
  const pad = terugNaar === "/beheer" ? "/beheer" : "/klantenportaal"
  if (!adres) return NextResponse.json({ ok: true })
  const db = supabaseAdmin()

  let toegestaan = false
  if (adminAdressen().includes(adres)) {
    toegestaan = true
  } else {
    const { data } = await db.from("clients").select("id").eq("email", adres).maybeSingle()
    toegestaan = Boolean(data)
  }
  // Alleen op de beheerpagina zeggen we of het adres bekend is, voor klanten blijft het altijd hetzelfde antwoord.
  if (!toegestaan) return NextResponse.json(pad === "/beheer" ? { ok: true, gekend: false } : { ok: true })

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

  await stuurMail({ aan: adres, ...(doel === "eerste" ? activatieMail({ link }) : wachtwoordVergetenMail({ link })) })
  return NextResponse.json({ ok: true })
}
