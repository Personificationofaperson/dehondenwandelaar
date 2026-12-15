import { REGEL_WEEK } from "./regels"
const SITE = () => process.env.SITE_URL || "https://dehondenwandelaar.be"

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
      body: JSON.stringify({ from, to: aan, subject: onderwerp, text: tekst }),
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

Inloggen kan op ${SITE()}/account met dit e-mailadres. Je krijgt dan een inloglink in je mailbox, een wachtwoord is niet nodig.

Daar kan je ook dagen aanvragen voor een wandeling of dagpakket. ${REGEL_WEEK} Elke aanvraag moet nog door mij bevestigd worden, je krijgt daarvan een mail.

Tot snel!
Kimberly
De Hondenwandelaar`,
  }
}
