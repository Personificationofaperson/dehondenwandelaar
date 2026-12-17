import { NextResponse } from "next/server"
import { gebruikVanRequest, supabaseAdmin, vandaagBE, plusDagen } from "../../../lib/server"
import { bezetteDagen } from "../../../lib/google"
import { beschikbareTijden } from "../../../lib/tijdsloten-db"

// Geeft voor een maand terug welke dagen niet kiesbaar zijn (enkel ja of nee, geen details uit mijn agenda).
export async function GET(request) {
  const user = await gebruikVanRequest(request)
  if (!user) return NextResponse.json({ fout: "Niet ingelogd" }, { status: 401 })
  const maand = new URL(request.url).searchParams.get("maand") || vandaagBE().slice(0, 7)
  if (!/^\d{4}-\d{2}$/.test(maand)) return NextResponse.json({ fout: "Ongeldige maand" }, { status: 400 })
  const dagen = []
  for (let d = `${maand}-01`; d.startsWith(maand); d = plusDagen(d, 1)) dagen.push(d)
  const bezet = new Set(await bezetteDagen(dagen[0], dagen[dagen.length - 1], dagen))
  const { data } = await supabaseAdmin()
    .from("booking_requests").select("dag").eq("client_id", user.id).neq("status", "afgekeurd").like("dag", `${maand}%`)
  ;(data || []).forEach((r) => bezet.add(r.dag))
  // Dagen die ik zelf gesloten heb en waarop geen enkel uur meer vrij is, zijn niet kiesbaar.
  const { data: dicht } = await supabaseAdmin().from("vrije_tijdsloten").select("dag").eq("soort", "dicht").like("dag", `${maand}%`)
  const gesloten = [...new Set((dicht || []).map((r) => r.dag))]
  if (gesloten.length) {
    const tijden = await beschikbareTijden(gesloten, 30)
    gesloten.forEach((d) => { if (!tijden[d]?.length) bezet.add(d) })
  }
  return NextResponse.json({ bezet: [...bezet] })
}
