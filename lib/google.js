import { JWT } from "google-auth-library"

const TZ = "Europe/Brussels"
// Momenten waarop ik wandel; een dag is vol als hier al iets in je agenda staat.
const VENSTERS = [["06:30", "08:30"], ["17:30", "20:00"]]

export function googleKlaar() {
  return Boolean(process.env.GOOGLE_SERVICE_ACCOUNT_JSON && process.env.GOOGLE_CALENDAR_ID)
}

async function token() {
  const sleutel = JSON.parse(process.env.GOOGLE_SERVICE_ACCOUNT_JSON)
  const jwt = new JWT({
    email: sleutel.client_email,
    key: sleutel.private_key,
    scopes: ["https://www.googleapis.com/auth/calendar"],
  })
  return (await jwt.getAccessToken()).token
}

// 'YYYY-MM-DD' + 'HH:MM' in Belgische tijd naar een echt tijdstip.
function brussel(dag, tijd) {
  const gok = new Date(`${dag}T${tijd}:00Z`)
  const p = Object.fromEntries(
    new Intl.DateTimeFormat("en-US", {
      timeZone: TZ, hour12: false, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit",
    }).formatToParts(gok).map((x) => [x.type, x.value])
  )
  const alsUtc = Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour % 24, +p.minute)
  return new Date(gok.getTime() - (alsUtc - gok.getTime()))
}

// Geeft de dagen terug (YYYY-MM-DD) waarop je agenda al bezet is tijdens mijn wandelmomenten.
export async function bezetteDagen(vanDag, totDag, dagen) {
  if (!googleKlaar()) return []
  const res = await fetch("https://www.googleapis.com/calendar/v3/freeBusy", {
    method: "POST",
    headers: { Authorization: `Bearer ${await token()}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      timeMin: brussel(vanDag, "00:00").toISOString(),
      timeMax: brussel(totDag, "23:59").toISOString(),
      timeZone: TZ,
      items: [{ id: process.env.GOOGLE_CALENDAR_ID }],
    }),
  })
  if (!res.ok) return []
  const json = await res.json()
  const bezet = (json.calendars?.[process.env.GOOGLE_CALENDAR_ID]?.busy || []).map((b) => [new Date(b.start), new Date(b.end)])
  return dagen.filter((dag) =>
    VENSTERS.some(([van, tot]) => {
      const a = brussel(dag, van), b = brussel(dag, tot)
      return bezet.some(([s, e]) => s < b && e > a)
    })
  )
}

export async function maakAgendaItem({ dag, titel, beschrijving }) {
  if (!googleKlaar()) return null
  const volgende = new Date(`${dag}T12:00:00Z`)
  volgende.setUTCDate(volgende.getUTCDate() + 1)
  const res = await fetch(
    `https://www.googleapis.com/calendar/v3/calendars/${encodeURIComponent(process.env.GOOGLE_CALENDAR_ID)}/events`,
    {
      method: "POST",
      headers: { Authorization: `Bearer ${await token()}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        summary: titel,
        description: beschrijving,
        start: { date: dag },
        end: { date: volgende.toISOString().slice(0, 10) },
        transparency: "transparent",
      }),
    }
  )
  if (!res.ok) return null
  return (await res.json()).id
}
