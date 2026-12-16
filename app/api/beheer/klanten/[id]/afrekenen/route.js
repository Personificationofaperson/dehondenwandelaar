import { NextResponse } from "next/server"
import { supabaseAdmin, eisAdmin } from "../../../../../../lib/server"

// Zet alle bevestigde afspraken van deze klant op afgerekend, zodat de teller opnieuw begint.
export async function POST(request, { params }) {
  if (!(await eisAdmin(request))) return NextResponse.json({ fout: "Geen toegang" }, { status: 403 })
  const { id } = await params
  const { error, count } = await supabaseAdmin().from("booking_requests")
    .update({ afgerekend: true }, { count: "exact" })
    .eq("client_id", id).eq("status", "goedgekeurd").eq("afgerekend", false)
  if (error) return NextResponse.json({ fout: error.message }, { status: 500 })
  return NextResponse.json({ ok: true, aantal: count })
}
