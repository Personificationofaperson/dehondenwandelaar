import { NextResponse } from "next/server"
import { supabaseAdmin } from "../../../lib/server"

// Dagelijkse oproep (vercel.json) zodat het gratis Supabase-project niet in slaap valt.
export async function GET() {
  try {
    const { error } = await supabaseAdmin().from("clients").select("id", { head: true, count: "exact" })
    return NextResponse.json({ ok: !error })
  } catch {
    return NextResponse.json({ ok: false })
  }
}
