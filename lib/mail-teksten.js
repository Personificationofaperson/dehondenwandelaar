// Alle teksten van de mails op één plek. Pas hier gerust de woorden aan.
// Een regel die alleen uit een link bestaat (of "Label: link") wordt in de mail automatisch een knop.
import { REGEL_VOORAF } from "./regels"

const SITE = () => process.env.SITE_URL || "https://dehondenwandelaar.be"
const ONDERTEKENING = "Je hondenwandelaar,\nKimberly"
// Het adres info@ heeft geen mailbox, dus klanten krijgen mee waar ze me wel bereiken.
const ONDERTEKENING_KLANT = `${ONDERTEKENING}\n\nAntwoorden op deze mail komen niet aan. Stuur me gerust een berichtje via WhatsApp op 0468 58 49 98.`

const datumLang = (dag) => new Date(`${dag}T12:00:00Z`).toLocaleDateString("nl-BE", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "UTC" })
const datumKort = (dag) => new Date(`${dag}T12:00:00Z`).toLocaleDateString("nl-BE", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" })

// Mail aan de klant nadat jij het account hebt aangemaakt.
export function uitnodigingsMail({ naam, ontbreekt }) {
  const vragen = ontbreekt > 0
    ? ` Er ${ontbreekt === 1 ? "is nog 1 vraag" : `zijn nog ${ontbreekt} vragen`} die we niet hebben ingevuld, die kan je zelf aanvullen.`
    : ""
  return {
    onderwerp: "Je gegevens bij De Hondenwandelaar",
    tekst: `Hoi ${naam},

Leuk dat we hebben kennisgemaakt! Wat we samen besproken hebben, heb ik alvast voor je ingevuld in je persoonlijke omgeving op mijn website.

Wil je even nakijken of alles klopt?${vragen}

Om te starten activeer je je account en kies je een wachtwoord. Klik hiervoor op "Account activeren" en vul het e-mailadres in waarop je deze mail ontvangt. Je krijgt dan een mail met een knop. Daarna log je altijd in met je e-mailadres en wachtwoord.

Account activeren: ${SITE()}/klantenportaal/activeren

Daar kan je ook dagen aanvragen voor een wandeling of dagpakket. ${REGEL_VOORAF} Elke aanvraag moet nog door mij bevestigd worden, je krijgt daarvan een mail.

Tot snel!
${ONDERTEKENING_KLANT}`,
  }
}

// Welkomstmail: wordt één keer verstuurd zodra de klant voor het eerst inlogt.
export function welkomMail({ naam }) {
  return {
    onderwerp: "Welkom bij De Hondenwandelaar, goed om te weten",
    tekst: `Hoi ${naam},

Fijn dat je er bent! Dit is hoe het bij mij werkt:

**Boeken**
${REGEL_VOORAF}
De uren die je in de agenda ziet, zijn de momenten waarop ik meestal kan. Ze zijn niet gekoppeld aan mijn live agenda, dus elke aanvraag bevestig ik eerst zelf. Je krijgt een mailtje als ik akkoord ga, als het niet lukt of als ik een ander uur voorstel.

**Betalen**
Betalingen verlopen via Ring Twice, tenzij we iets anders afspreken.

**Voor de wandeling**
Leg de spulletjes van je hond graag op voorhand klaar.

**Annuleren**
Laat het me graag minstens 24 uur van tevoren weten.

**Op tijd?**
Ik probeer altijd op het afgesproken uur aanwezig te zijn. Omdat ik met honden werk, kan ik soms iets later zijn. Daar hoef je je geen zorgen over te maken: een afspraak gaat altijd door zodra ik die bevestig. Ik reken met een marge van 1 uur.

Tot snel!

Naar mijn persoonlijke omgeving: ${SITE()}/klantenportaal

${ONDERTEKENING_KLANT}`,
  }
}

// Mail met de knop om het account te activeren (klant klikt op "Account activeren").
export function activatieMail({ link }) {
  return {
    onderwerp: "Activeer je account bij De Hondenwandelaar",
    tekst: `Hoi,

Leuk dat we hebben kennisgemaakt! Met deze knop activeer je je account en kies je je wachtwoord:

Activeer je account: ${link}

De link werkt één keer en is een uur geldig. Heb je dit niet aangevraagd? Dan mag je deze mail negeren.

${ONDERTEKENING_KLANT}`,
  }
}

// Mail met de knop om een nieuw wachtwoord te kiezen.
export function wachtwoordVergetenMail({ link }) {
  return {
    onderwerp: "Kies een nieuw wachtwoord voor De Hondenwandelaar",
    tekst: `Hoi,

Met deze knop kies je een nieuw wachtwoord:

Kies een nieuw wachtwoord: ${link}

De link werkt één keer en is een uur geldig. Heb je dit niet aangevraagd? Dan mag je deze mail negeren.

${ONDERTEKENING_KLANT}`,
  }
}

// Mail aan jou bij een nieuwe aanvraag. "dagen" is een lijst van { dag, link }.
export function nieuweAanvraagMail({ klantNaam, dienstNaam, opmerking, dagen }) {
  const blokken = dagen.map((d) => `**${datumLang(d.dag)}${d.tijd ? ` om ${d.tijd}` : ""}**${d.geenUur ? " (geen voorkeur voor het uur)" : ""}${d.toeslag ? ` (last-minute, + ${d.toeslag} euro toeslag)` : d.gratis ? " (last-minute, toeslag kwijtgescholden)" : ""}\nBevestigen of afkeuren: ${d.link}`).join("\n\n")
  return {
    onderwerp: `Aanvraag van ${klantNaam}: ${dagen.map((d) => datumKort(d.dag)).join(", ")}`,
    tekst: `${klantNaam} vraagt ${dagen.length === 1 ? "de volgende dag" : "de volgende dagen"} aan (${dienstNaam}).${opmerking ? `\n\nOpmerking of voorkeursuur van de klant: ${opmerking}` : ""}

${blokken}

${ONDERTEKENING}`,
  }
}

// Mail aan de klant nadat jij een aanvraag hebt goedgekeurd of afgekeurd.
export function beslissingMail({ goed, naam, datum, dienstNaam }) {
  return goed
    ? {
        onderwerp: `Bevestigd: ${datum}`,
        tekst: `Hoi ${naam},\n\nGoed nieuws, ik heb je aanvraag voor ${datum} bevestigd (${dienstNaam}).\n\nTot dan!\n${ONDERTEKENING_KLANT}`,
      }
    : {
        onderwerp: `Je aanvraag voor ${datum}`,
        tekst: `Hoi ${naam},\n\nHelaas lukt het niet om je aanvraag voor ${datum} te bevestigen. Kies gerust een andere dag in je persoonlijke omgeving, of laat het me weten, dan zoeken we samen iets.\n\n${ONDERTEKENING_KLANT}`,
      }
}

// Mail aan de klant met mijn tegenvoorstel voor een ander uur.
export function voorstelMail({ naam, datum, oud, nieuw, link }) {
  return {
    onderwerp: `Ander uur voorgesteld voor ${datum}`,
    tekst: `Hoi ${naam},\n\nOp ${datum}${oud ? ` om ${oud}` : ""} kan ik helaas niet, maar ${nieuw} uur lukt wel. Past dat voor jou?\n\nAntwoord hier: ${link}\n\nOok in je persoonlijke omgeving onder "Mijn aanvragen" kan je antwoorden.\n\n${ONDERTEKENING_KLANT}`,
  }
}

// Mail aan jou wanneer de klant op een tegenvoorstel antwoordt.
export function voorstelAntwoordMail({ klantNaam, datum, tijd, akkoord }) {
  return {
    onderwerp: `${klantNaam} ${akkoord ? "is akkoord met" : "past voor"} ${datum}`,
    tekst: akkoord
      ? `${klantNaam} is akkoord met ${datum} om ${tijd}. De afspraak staat nu op bevestigd.\n\n${ONDERTEKENING}`
      : `${klantNaam} past voor ${datum} om ${tijd}. De aanvraag staat op afgekeurd en het uur is weer vrij.\n\n${ONDERTEKENING}`,
  }
}

// Mail aan jou wanneer een klant 10 bevestigde afspraken heeft die nog niet zijn afgerekend.
export function tellerMail({ klantNaam, aantal, bedrag }) {
  return {
    onderwerp: `${klantNaam} heeft ${aantal} afspraken, tijd om af te rekenen`,
    tekst: `${klantNaam} heeft ${aantal} bevestigde afspraken die nog niet zijn afgerekend.\n\nTe vragen via Ring Twice: ${bedrag} euro.\n\nIn je beheer zie je het overzicht per afspraak. Daar zet je ook op "Afgerekend" als het betaald is, dan begint de teller opnieuw.\n\n${ONDERTEKENING}`,
  }
}
