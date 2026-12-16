import { GRATIS_LAST_MINUTE } from "./prijzen"

// Hoeveel last-minute aanvragen een klant nog zonder toeslag kan doen.
// Afgekeurde aanvragen tellen niet mee, die geven het tegoed terug.
export async function gratisOver(db, clientId) {
  const [{ data: klant }, { count }] = await Promise.all([
    db.from("clients").select("gratis_last_minute").eq("id", clientId).maybeSingle(),
    db.from("booking_requests").select("id", { count: "exact", head: true }).eq("client_id", clientId).eq("toeslag_gratis", true).neq("status", "afgekeurd"),
  ])
  const totaal = klant?.gratis_last_minute ?? GRATIS_LAST_MINUTE
  return Math.max(0, totaal - (count || 0))
}
