import { NextResponse } from "next/server"
import { gebruikVanRequest, supabaseAdmin } from "../../../lib/server"
import { welkomMail } from "../../../lib/mail-teksten"
import { stuurMail } from "../../../lib/mail"

// Stuurt de welkomstmail één keer, de eerste keer dat een klant inlogt.
export async function POST(request) {
  const user = await gebruikVanRequest(request)
  if (!user) return NextResponse.json({ fout: "Niet ingelogd" }, { status: 401 })
  const db = supabaseAdmin()
  // Eerst de vlag zetten, zodat twee gelijktijdige oproepen nooit twee mails geven.
  const { data } = await db.from("clients").update({ welkom_verstuurd_op: new Date().toISOString() })
    .eq("id", user.id).is("welkom_verstuurd_op", null).select("naam,email")
  const klant = data?.[0]
  if (!klant) return NextResponse.json({ ok: true, verstuurd: false })
  const res = await stuurMail({ aan: klant.email, ...welkomMail({ naam: (klant.naam || "").split(" ")[0] }) })
  if (!res.ok) await db.from("clients").update({ welkom_verstuurd_op: null }).eq("id", user.id)
  return NextResponse.json({ ok: true, verstuurd: res.ok })
}
