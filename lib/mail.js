
const esc = (t) => t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")

// Links worden knoppen of tekstlinks, zodat er nooit een lange URL in de mail staat.
function naarHtml(tekst) {
  const knop = (url, label) =>
    `<a href="${esc(url)}" style="display:inline-block;background:#B54622;color:#ffffff;text-decoration:none;font-weight:600;padding:12px 22px;border-radius:999px;margin:4px 0">${esc(label)}</a>`
  const labelVoor = (url, voor) => {
    if (url.includes("/inloggen/")) return voor || "Inloggen"
    if (url.includes("/beslis/")) return voor || "Bevestigen of afkeuren"
    if (url.includes("/klantenportaal")) return voor || "Naar mijn persoonlijke omgeving"
    return "Open"
  }
  const regels = tekst.split("\n").map((regel) => {
    const m = regel.match(/^(?:(.*?):\s*)?(https?:\/\/\S+)$/)
    if (m) return knop(m[2], labelVoor(m[2], m[1]))
    return esc(regel).replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
  })
  return `<div style="font-family:Arial,Helvetica,sans-serif;font-size:16px;line-height:1.6;color:#2b2623">${regels.join("<br>")}</div>`
}

export async function stuurMail({ aan, onderwerp, tekst }) {
  if (!process.env.RESEND_API_KEY) return { ok: false, reden: "RESEND_API_KEY ontbreekt" }
  const afzenders = [
    process.env.RESEND_FROM || process.env.MAIL_FROM || "De Hondenwandelaar <info@dehondenwandelaar.be>",
    "De Hondenwandelaar <onboarding@resend.dev>",
  ]
  let reden = ""
  // Eerst het eigen domein; is dat nog niet goedgekeurd door Resend, dan de testafzender.
  for (const from of afzenders) {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from, to: aan, subject: onderwerp, text: tekst.replace(/\*\*/g, ""), html: naarHtml(tekst) }),
    })
    if (res.ok) return { ok: true }
    reden = await res.text()
  }
  return { ok: false, reden }
}

export { uitnodigingsMail } from "./mail-teksten"
