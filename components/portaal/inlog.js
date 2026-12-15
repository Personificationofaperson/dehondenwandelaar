"use client"

import { useState } from "react"
import { supabaseBrowser, portaalGekoppeld } from "../../lib/supabase"
import { VELD, LABEL } from "../../lib/ui"
import Poot from "../poot"

export default function Inlog({ titel, intro, terugNaar }) {
  const [email, setEmail] = useState("")
  const [wachtwoord, setWachtwoord] = useState("")
  const [status, setStatus] = useState("idle")
  const [fout, setFout] = useState("")

  async function metWachtwoord(e) {
    e.preventDefault()
    if (!portaalGekoppeld) { setStatus("ongekoppeld"); return }
    setStatus("bezig"); setFout("")
    const { error } = await supabaseBrowser().auth.signInWithPassword({ email: email.trim().toLowerCase(), password: wachtwoord })
    if (error) { setStatus("idle"); setFout("Dat klopt niet. Vraag gerust een inloglink aan, dan kom je er ook in."); return }
    window.location.reload()
  }

  async function verstuur(e) {
    e.preventDefault()
    if (!portaalGekoppeld) { setStatus("ongekoppeld"); return }
    setStatus("bezig")
    // Altijd dezelfde melding, zodat niemand kan nagaan wie er klant is.
    await fetch("/api/inloglink", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: email.trim().toLowerCase(), terugNaar }),
    }).catch(() => {})
    setStatus("verstuurd")
  }

  return (
    <div className="mx-auto max-w-md">
      <span className="eyebrow"><Poot size={13} /> Persoonlijke omgeving</span>
      <h1 className="mt-3">{titel}</h1>
      <p className="lead mt-4">{intro}</p>
      {status === "ongekoppeld" ? (
        <div className="card mt-8 p-6">
          <p className="font-semibold text-ink">Inloggen is nog niet actief</p>
          <p className="mt-2 text-muted">De koppeling met de database is nog niet gemaakt. Zodra dat gebeurd is, kan je hier inloggen.</p>
        </div>
      ) : status === "verstuurd" ? (
        <div className="card mt-8 p-6">
          <p className="font-semibold text-ink">Check je mailbox</p>
          <p className="mt-2 text-muted">
            Staat dit e-mailadres bij mij in het systeem, dan krijg je zo meteen een inloglink. Kijk ook even in je spam.
          </p>
        </div>
      ) : (
        <form onSubmit={wachtwoord ? metWachtwoord : verstuur} className="card mt-8 space-y-4 p-6">
          <div>
            <label htmlFor="email" className={LABEL}>E-mailadres</label>
            <input id="email" type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} className={VELD} />
          </div>
          <div>
            <label htmlFor="ww" className={LABEL}>Wachtwoord</label>
            <input id="ww" type="password" autoComplete="current-password" value={wachtwoord} onChange={(e) => setWachtwoord(e.target.value)} className={VELD} />
          </div>
          {fout && <p role="alert" className="text-sm font-semibold text-accent">{fout}</p>}
          <button type="submit" disabled={status === "bezig"} className="btn btn-primary w-full">
            {status === "bezig" ? "Even geduld..." : wachtwoord ? "Inloggen" : "Stuur me een inloglink"}
          </button>
          <p className="text-sm text-muted">Eerste keer of wachtwoord vergeten? Laat het wachtwoordveld leeg en klik op de knop, dan krijg je een inloglink. Ingelogd blijf je op dit toestel tot je zelf uitlogt.</p>
        </form>
      )}
    </div>
  )
}
