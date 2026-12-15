import { NextResponse } from "next/server"
import { supabaseAdmin, eisAdmin } from "../../../../lib/server"
import { bewaarAntwoorden } from "../../../../lib/antwoorden"

export async function GET(request) {
  if (!(await eisAdmin(request))) return NextResponse.json({ fout: "Geen toegang" }, { status: 403 })
  const db = supabaseAdmin()
  const [klanten, antwoorden, aanvragen] = await Promise.all([
    db.from("clients").select("*").order("created_at", { ascending: false }),
    db.from("intake_answers").select("*"),
    db.from("booking_requests").select("*").order("dag", { ascending: true }),
  ])
  return NextResponse.json({
    klanten: klanten.data || [],
    antwoorden: antwoorden.data || [],
    aanvragen: aanvragen.data || [],
  })
}

export async function POST(request) {
  if (!(await eisAdmin(request))) return NextResponse.json({ fout: "Geen toegang" }, { status: 403 })
  const { naam, email, telefoon, antwoorden = {} } = await request.json()
  if (!naam?.trim() || !email?.trim()) return NextResponse.json({ fout: "Naam en e-mail zijn verplicht" }, { status: 400 })
  const db = supabaseAdmin()
  const mail = email.trim().toLowerCase()
  const { data, error } = await db.auth.admin.createUser({ email: mail, email_confirm: true })
  if (error) return NextResponse.json({ fout: error.message.includes("already") ? "Dit e-mailadres heeft al een account" : error.message }, { status: 400 })
  const id = data.user.id
  const { error: e2 } = await db.from("clients").insert({ id, email: mail, naam: naam.trim(), telefoon: telefoon?.trim() || null })
  if (e2) {
    await db.auth.admin.deleteUser(id)
    return NextResponse.json({ fout: e2.message }, { status: 500 })
  }
  await bewaarAntwoorden(db, id, antwoorden)
  return NextResponse.json({ id })
}
