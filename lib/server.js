import { createClient } from "@supabase/supabase-js"
import crypto from "node:crypto"

export function supabaseAdmin() {
  return createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
  })
}

// Leest de ingelogde gebruiker uit de Authorization-header.
export async function gebruikVanRequest(request) {
  const token = (request.headers.get("authorization") || "").replace(/^Bearer\s+/i, "")
  if (!token) return null
  const { data, error } = await supabaseAdmin().auth.getUser(token)
  if (error || !data?.user) return null
  return data.user
}

// ADMIN_EMAIL mag meerdere adressen bevatten, gescheiden door een komma.
export function adminAdressen() {
  return (process.env.ADMIN_EMAIL || process.env.CONTACT_EMAIL || "").split(",").map((a) => a.trim().toLowerCase()).filter(Boolean)
}

export function isAdmin(user) {
  return Boolean(user?.email && adminAdressen().includes(user.email.toLowerCase()))
}

export async function eisAdmin(request) {
  const user = await gebruikVanRequest(request)
  return isAdmin(user) ? user : null
}

// Veilige link in de mail: alleen wie de mail heeft kan beslissen.
export function beslisToken(id) {
  return crypto.createHmac("sha256", process.env.BESLIS_SECRET || "").update(id).digest("hex")
}
export function geldigBeslisToken(id, token) {
  if (!process.env.BESLIS_SECRET || !token) return false
  const verwacht = Buffer.from(beslisToken(id))
  const gekregen = Buffer.from(String(token))
  return verwacht.length === gekregen.length && crypto.timingSafeEqual(verwacht, gekregen)
}

// Vandaag in Belgie als YYYY-MM-DD.
export function vandaagBE() {
  return new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Brussels" }).format(new Date())
}
export function plusDagen(dag, n) {
  const d = new Date(`${dag}T12:00:00Z`)
  d.setUTCDate(d.getUTCDate() + n)
  return d.toISOString().slice(0, 10)
}

// Veilige link in de mail voor het antwoord van de klant op een tegenvoorstel.
export function voorstelToken(id) {
  return beslisToken(`voorstel:${id}`)
}
export function geldigVoorstelToken(id, token) {
  if (!process.env.BESLIS_SECRET || !token) return false
  const verwacht = Buffer.from(voorstelToken(id))
  const gekregen = Buffer.from(String(token))
  return verwacht.length === gekregen.length && crypto.timingSafeEqual(verwacht, gekregen)
}
