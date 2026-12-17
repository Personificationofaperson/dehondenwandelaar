import { supabaseAdmin, vandaagBE } from "./server"
import { startTijden } from "./tijdsloten"

// Per dag de vrije starttijden voor een wandeling van `duur` minuten.
export async function beschikbareTijden(dagen, duur, negeerId = null) {
  const db = supabaseAdmin()
  const [{ data: extra }, { data: bezet }] = await Promise.all([
    db.from("vrije_tijdsloten").select("dag,van,tot,soort").in("dag", dagen),
    db.from("booking_requests").select("id,dag,starttijd,duur").in("dag", dagen).in("status", ["wacht", "goedgekeurd", "voorstel"]).not("starttijd", "is", null),
  ])
  const nu = new Intl.DateTimeFormat("nl-BE", { timeZone: "Europe/Brussels", hour: "2-digit", minute: "2-digit", hour12: false }).format(new Date())
  const nuMin = Number(nu.slice(0, 2)) * 60 + Number(nu.slice(3, 5))
  const vandaag = vandaagBE()
  const tijden = {}
  for (const d of dagen) {
    tijden[d] = startTijden(
      (extra || []).filter((e) => e.dag === d && e.soort !== "dicht"),
      duur,
      (bezet || []).filter((b) => b.dag === d && b.id !== negeerId),
      d === vandaag ? nuMin : 0,
      (extra || []).filter((e) => e.dag === d && e.soort === "dicht"),
    )
  }
  return tijden
}
