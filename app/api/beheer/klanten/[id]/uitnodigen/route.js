import { NextResponse } from "next/server"
import { supabaseAdmin, eisAdmin } from "../../../../../../lib/server"
import { stuurMail, uitnodigingsMail } from "../../../../../../lib/mail"
import { VERPLICHTE_VRAGEN } from "../../../../../../lib/intake-vragen"

export async function POST(request, { params }) {
  if (!(await eisAdmin(request))) return NextResponse.json({ fout: "Geen toegang" }, { status: 403 })
  const { id } = await params
  const db = supabaseAdmin()
  const { data: klant } = await db.from("clients").select("*").eq("id", id).single()
  if (!klant) return NextResponse.json({ fout: "Klant niet gevonden" }, { status: 404 })
  const { data: antw } = await db.from("intake_answers").select("vraag_key").eq("client_id", id)
  const gevuld = new Set((antw || []).map((a) => a.vraag_key))
  const ingevuld = gevuld.size
  const ontbreekt = VERPLICHTE_VRAGEN.filter((v) => !gevuld.has(v.key)).length
  const mail = uitnodigingsMail({ naam: klant.naam.split(" ")[0], ingevuld, ontbreekt })
  const res = await stuurMail({ aan: klant.email, ...mail })
  if (!res.ok) return NextResponse.json({ fout: `Mail niet verstuurd: ${res.reden}` }, { status: 500 })
  await db.from("clients").update({ uitgenodigd_op: new Date().toISOString() }).eq("id", id)
  return NextResponse.json({ ok: true })
}
