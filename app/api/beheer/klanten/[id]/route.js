import { NextResponse } from "next/server"
import { supabaseAdmin, eisAdmin } from "../../../../../lib/server"
import { bewaarAntwoorden } from "../../../../../lib/antwoorden"

export async function PUT(request, { params }) {
  if (!(await eisAdmin(request))) return NextResponse.json({ fout: "Geen toegang" }, { status: 403 })
  const { id } = await params
  const { naam, telefoon, antwoorden = {} } = await request.json()
  const db = supabaseAdmin()
  const { error } = await db.from("clients").update({ naam: naam?.trim(), telefoon: telefoon?.trim() || null }).eq("id", id)
  if (error) return NextResponse.json({ fout: error.message }, { status: 500 })
  await bewaarAntwoorden(db, id, antwoorden)
  return NextResponse.json({ ok: true })
}

// Klant en alles wat erbij hoort volledig verwijderen.
export async function DELETE(request, { params }) {
  if (!(await eisAdmin(request))) return NextResponse.json({ fout: "Geen toegang" }, { status: 403 })
  const { id } = await params
  const { error } = await supabaseAdmin().auth.admin.deleteUser(id)
  if (error) return NextResponse.json({ fout: error.message }, { status: 500 })
  return NextResponse.json({ ok: true })
}
