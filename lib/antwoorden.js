import { GELDIGE_KEYS } from "./intake-vragen"

export async function bewaarAntwoorden(db, id, antwoorden) {
  const rijen = Object.entries(antwoorden || {})
    .filter(([k, v]) => GELDIGE_KEYS.has(k) && String(v ?? "").trim() !== "")
    .map(([vraag_key, v]) => ({
      client_id: id, vraag_key, antwoord: String(v).trim(), ingevuld_door: "kimberly", updated_at: new Date().toISOString(),
    }))
  if (rijen.length) await db.from("intake_answers").upsert(rijen)
}
