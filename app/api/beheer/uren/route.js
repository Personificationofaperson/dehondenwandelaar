import { NextResponse } from "next/server"
import { supabaseAdmin, eisAdmin } from "../../../../lib/server"
import { beschikbareTijden } from "../../../../lib/tijdsloten-db"

// Vrije uren voor de dag van een aanvraag, zodat ik een ander uur kan voorstellen.
export async function GET(request) {
  if (!(await eisAdmin(request))) return NextResponse.json({ fout: "Geen toegang" }, { status: 403 })
  const id = new URL(request.url).searchParams.get("id")
  const { data: r } = await supabaseAdmin().from("booking_requests").select("id,dag,duur,dienst,starttijd").eq("id", id).single()
  if (!r || !r.duur) return NextResponse.json({ fout: "Voor deze aanvraag kan geen ander uur voorgesteld worden" }, { status: 400 })
  const tijden = (await beschikbareTijden([r.dag], r.duur, r.id))[r.dag].filter((t) => t !== r.starttijd)
  return NextResponse.json({ tijden })
}
