"use client"

import { useState } from "react"
import Link from "next/link"
import { supabaseBrowser, portaalGekoppeld } from "../../lib/supabase"
import { VELD, LABEL } from "../../lib/ui"
import Poot from "../poot"

// modus: "inloggen" | "activeren" | "vergeten", elk op een eigen pagina
export default function Inlog({ modus = "inloggen", titel, intro, terugNaar = "/account" }) {
  const [email, setEmail] = useState("")
  const [wachtwoord, setWachtwoord] = useState("")
  const [status, setStatus] = useState("idle")
  const [fout, setFout] = useState("")
  const naar = terugNaar === "/beheer" ? "?naar=beheer" : ""
  const loginHref = terugNaar === "/beheer" ? "/beheer" : "/account"

  async function inloggen(e) {
    e.preventDefault()
    if (!portaalGekoppeld) { setStatus("ongekoppeld"); return }
    setStatus("bezig"); setFout("")
    const { error } = await supabaseBrowser().auth.signInWithPassword({ email: email.trim().toLowerCase(), password: wachtwoord })
    if (error) { setStatus("idle"); setFout("E-mailadres of wachtwoord klopt niet."); return }
    window.location.href = loginHref
  }

  async function stuurLink(e) {
    e.preventDefault()
    if (!portaalGekoppeld) { setStatus("ongekoppeld"); return }
    setStatus("bezig")
    // Altijd dezelfde melding, zodat niemand kan nagaan wie er klant is.
    await fetch("/api/inloglink", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: email.trim().toLowerCase(), terugNaar, doel: modus === "activeren" ? "eerste" : "vergeten" }),
    }).catch(() => {})
    setStatus("verstuurd")
  }

  const activeren = modus === "activeren"
  const kop = modus === "inloggen" ? titel : activeren ? "Account activeren" : "Wachtwoord vergeten"
  const uitleg = modus === "inloggen" ? intro
    : activeren ? "Heb ik na onze kennismaking een account voor je aangemaakt? Vul dan je e-mailadres in. Je krijgt een mail met een knop om je account te activeren en je wachtwoord te kiezen."
    : "Vul je e-mailadres in, dan krijg je een mail met een knop om een nieuw wachtwoord te kiezen."

  return (
    <div className="mx-auto max-w-md">
      <span className="eyebrow"><Poot size={13} /> Persoonlijke omgeving</span>
      <h1 className="mt-3">{kop}</h1>
      <p className="lead mt-4">{uitleg}</p>
      {status === "ongekoppeld" ? (
        <div className="card mt-8 p-6">
          <p className="font-semibold text-ink">Inloggen is nog niet actief</p>
          <p className="mt-2 text-muted">De koppeling met de database is nog niet gemaakt. Zodra dat gebeurd is, kan je hier inloggen.</p>
        </div>
      ) : status === "verstuurd" ? (
        <div className="card mt-8 space-y-3 p-6">
          <p className="font-semibold text-ink">Check je mailbox</p>
          <p className="text-muted">
            {activeren
              ? "Je krijgt zometeen een mail om je account te activeren. Kijk ook even in je spam."
              : "Je krijgt zometeen een mail om een nieuw wachtwoord te kiezen. Kijk ook even in je spam."}
          </p>
          <Link href={loginHref} className="btn btn-outline">Terug naar inloggen</Link>
        </div>
      ) : modus === "inloggen" ? (
        <>
          <form onSubmit={inloggen} className="card mt-8 space-y-4 p-6">
            <div>
              <label htmlFor="email" className={LABEL}>E-mailadres</label>
              <input id="email" type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} className={VELD} />
            </div>
            <div>
              <label htmlFor="ww" className={LABEL}>Wachtwoord</label>
              <input id="ww" type="password" required autoComplete="current-password" value={wachtwoord} onChange={(e) => setWachtwoord(e.target.value)} className={VELD} />
            </div>
            {fout && <p role="alert" className="text-sm font-semibold text-accent">{fout}</p>}
            <button type="submit" disabled={status === "bezig"} className="btn btn-primary w-full">{status === "bezig" ? "Even geduld..." : "Inloggen"}</button>
            <Link href={`/account/vergeten${naar}`} className="block text-sm font-semibold text-accent underline">Wachtwoord vergeten?</Link>
          </form>
          <div className="card mt-6 space-y-3 p-6">
            <p className="font-semibold text-ink">Nog geen wachtwoord?</p>
            <p className="text-muted">Heb ik na onze kennismaking een account voor je aangemaakt? Activeer het dan eerst.</p>
            <Link href={`/account/activeren${naar}`} className="btn btn-outline">Account activeren</Link>
          </div>
        </>
      ) : (
        <form onSubmit={stuurLink} className="card mt-8 space-y-4 p-6">
          <div>
            <label htmlFor="email" className={LABEL}>E-mailadres</label>
            <input id="email" type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} className={VELD} />
          </div>
          <button type="submit" disabled={status === "bezig"} className="btn btn-primary w-full">
            {status === "bezig" ? "Even geduld..." : activeren ? "Stuur me de activatiemail" : "Stuur me een mail"}
          </button>
          <Link href={loginHref} className="block text-sm font-semibold text-accent underline">Terug naar inloggen</Link>
        </form>
      )}
    </div>
  )
}
