import { REGEL_WEEK } from "./regels"
const SITE = () => process.env.SITE_URL || "https://dehondenwandelaar.be"

const esc = (t) => t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")

// Links worden knoppen of tekstlinks, zodat er nooit een lange URL in de mail staat.
function naarHtml(tekst) {
  const knop = (url, label) =>
    `<a href="${esc(url)}" style="display:inline-block;background:#B54622;color:#ffffff;text-decoration:none;font-weight:600;padding:12px 22px;border-radius:999px;margin:4px 0">${esc(label)}</a>`
  const labelVoor = (url, voor) => {
    if (url.includes("/inloggen/")) return voor || "Inloggen"
    if (url.includes("/beslis/")) return voor ? `Beoordeel ${voor}` : "Beoordeel aanvraag"
    if (url.includes("/account")) return "Naar mijn persoonlijke omgeving"
    return "Open"
  }
  const regels = tekst.split("\n").map((regel) => {
    const m = regel.match(/^(?:(.*?):\s*)?(https?:\/\/\S+)$/)
    if (m) return knop(m[2], labelVoor(m[2], m[1]))
    return esc(regel)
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
      body: JSON.stringify({ from, to: aan, subject: onderwerp, text: tekst, html: naarHtml(tekst) }),
    })
    if (res.ok) return { ok: true }
    reden = await res.text()
  }
  return { ok: false, reden }
}

export function uitnodigingsMail({ naam, ingevuld, ontbreekt }) {
  return {
    onderwerp: "Je gegevens bij De Hondenwandelaar",
    tekst: `Hoi ${naam},

Leuk dat we hebben kennisgemaakt! Wat we samen besproken hebben, heb ik alvast voor je ingevuld in je persoonlijke omgeving op mijn website.

Wil je even nakijken of alles klopt? Dat zijn ${ingevuld} antwoord${ingevuld === 1 ? "" : "en"}.${
      ontbreekt > 0 ? ` Er ${ontbreekt === 1 ? "is nog 1 vraag" : `zijn nog ${ontbreekt} vragen`} die we niet hebben ingevuld, die kan je zelf aanvullen.` : ""
    }

Om te starten activeer je je account: kies op de inlogpagina 'Eerste keer? Activeer je account', vul dit e-mailadres in en je krijgt een mail met een knop om je wachtwoord te kiezen. Daarna log je altijd in met e-mailadres en wachtwoord.\n\n${SITE()}/account\n

Daar kan je ook dagen aanvragen voor een wandeling of dagpakket. ${REGEL_WEEK} Elke aanvraag moet nog door mij bevestigd worden, je krijgt daarvan een mail.

Tot snel!
Kimberly
De Hondenwandelaar`,
  }
}
