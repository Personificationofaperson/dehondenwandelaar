"use client"

import { useState } from "react"
import { supabaseBrowser, portaalGekoppeld } from "../../lib/supabase"
import { VELD, LABEL } from "../../lib/ui"
import Poot from "../poot"

export default function Inlog({ titel, intro, terugNaar }) {
  const [email, setEmail] = useState("")
  const [status, setStatus] = useState("idle")

  async function verstuur(e) {
    e.preventDefault()
    if (!portaalGekoppeld) { setStatus("ongekoppeld"); return }
    setStatus("bezig")
    await fetch("/api/voorbereid", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email }) }).catch(() => {})
    // Altijd dezelfde melding, zodat niemand kan nagaan wie er klant is.
    await supabaseBrowser().auth.signInWithOtp({
      email: email.trim().toLowerCase(),
      options: { shouldCreateUser: false, emailRedirectTo: `${window.location.origin}${terugNaar}` },
    })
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
        <form onSubmit={verstuur} className="card mt-8 space-y-4 p-6">
          <div>
            <label htmlFor="email" className={LABEL}>E-mailadres</label>
            <input id="email" type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} className={VELD} />
          </div>
          <button type="submit" disabled={status === "bezig"} className="btn btn-primary w-full">
            {status === "bezig" ? "Even geduld..." : "Stuur me een inloglink"}
          </button>
          <p className="text-sm text-muted">Een wachtwoord is niet nodig.</p>
        </form>
      )}
    </div>
  )
}
