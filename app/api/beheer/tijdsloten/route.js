import { NextResponse } from "next/server"
import { supabaseAdmin, eisAdmin, vandaagBE } from "../../../../lib/server"
import { naarMin } from "../../../../lib/tijdsloten"

export async function GET(request) {
  if (!(await eisAdmin(request))) return NextResponse.json({ fout: "Geen toegang" }, { status: 403 })
  const { data } = await supabaseAdmin().from("vrije_tijdsloten").select("*").gte("dag", vandaagBE()).order("dag").order("van")
  return NextResponse.json({ tijdsloten: data || [] })
}

export async function POST(request) {
  if (!(await eisAdmin(request))) return NextResponse.json({ fout: "Geen toegang" }, { status: 403 })
  const { dag, van, tot, soort = "open" } = await request.json()
  if (!["open", "dicht"].includes(soort)) return NextResponse.json({ fout: "Ongeldige soort" }, { status: 400 })
  const tijd = /^\d{2}:\d{2}$/
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dag || "") || !tijd.test(van || "") || !tijd.test(tot || "")) return NextResponse.json({ fout: "Vul dag, van en tot in." }, { status: 400 })
  if (naarMin(tot) - naarMin(van) < 30) return NextResponse.json({ fout: "Het einde moet minstens 30 minuten na het begin liggen." }, { status: 400 })
  const { error } = await supabaseAdmin().from("vrije_tijdsloten").insert({ dag, van, tot, soort })
  if (error) return NextResponse.json({ fout: error.message }, { status: 500 })
  return NextResponse.json({ ok: true })
}

export async function DELETE(request) {
  if (!(await eisAdmin(request))) return NextResponse.json({ fout: "Geen toegang" }, { status: 403 })
  const id = new URL(request.url).searchParams.get("id")
  const { error } = await supabaseAdmin().from("vrije_tijdsloten").delete().eq("id", id)
  if (error) return NextResponse.json({ fout: error.message }, { status: 500 })
  return NextResponse.json({ ok: true })
}
