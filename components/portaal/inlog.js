"use client"

import { useState } from "react"
import { supabaseBrowser, portaalGekoppeld } from "../../lib/supabase"
import { VELD, LABEL } from "../../lib/ui"
import Poot from "../poot"

export default function Inlog({ titel, intro, terugNaar }) {
  const [modus, setModus] = useState("inloggen") // inloggen | eerste | vergeten
  const [email, setEmail] = useState("")
  const [wachtwoord, setWachtwoord] = useState("")
  const [status, setStatus] = useState("idle")
  const [fout, setFout] = useState("")

  function kies(m) { setModus(m); setStatus("idle"); setFout("") }

  async function inloggen(e) {
    e.preventDefault()
    if (!portaalGekoppeld) { setStatus("ongekoppeld"); return }
    setStatus("bezig"); setFout("")
    const { error } = await supabaseBrowser().auth.signInWithPassword({ email: email.trim().toLowerCase(), password: wachtwoord })
    if (error) { setStatus("idle"); setFout("E-mailadres of wachtwoord klopt niet. Is dit je eerste keer of ben je je wachtwoord vergeten? Gebruik dan de link hieronder."); return }
    window.location.reload()
  }

  async function stuurLink(e) {
    e.preventDefault()
    if (!portaalGekoppeld) { setStatus("ongekoppeld"); return }
    setStatus("bezig")
    // Altijd dezelfde melding, zodat niemand kan nagaan wie er klant is.
    await fetch("/api/inloglink", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: email.trim().toLowerCase(), terugNaar, doel: modus }),
    }).catch(() => {})
    setStatus("verstuurd")
  }

  const eerste = modus === "eerste"
  const kop = modus === "inloggen" ? titel : eerste ? "Account activeren" : "Nieuw wachtwoord kiezen"
  const uitleg = modus === "inloggen" ? intro
    : eerste ? "Je account is door mij aangemaakt na onze kennismaking. Vul je e-mailadres in, dan krijg je een link om je account te activeren en je wachtwoord te kiezen."
    : "Vul je e-mailadres in, dan krijg je een link om een nieuw wachtwoord te kiezen."

  return (
    <div className="mx-auto max-w-md">
      <span className="eyebrow"><Poot size={13} /> Persoonlijke omgeving</span>
      <h1 className="mt-3">{kop}</h1>
      <p className="lead mt-4">{uitleg}</p>
      {status !== "verstuurd" && status !== "ongekoppeld" && (
        <div role="tablist" className="mt-8 grid grid-cols-2 gap-1 rounded-pill bg-white p-1 shadow-soft">
          {[["inloggen", "Ik heb al een account"], ["eerste", "Ik ben nieuw"]].map(([m, label]) => {
            const actief = m === "eerste" ? eerste : modus !== "eerste"
            return (
              <button key={m} type="button" role="tab" aria-selected={actief} onClick={() => kies(m)}
                className={`rounded-pill px-3 py-2.5 text-sm font-bold transition ${actief ? "bg-accent text-white" : "text-muted hover:text-ink"}`}>
                {label}
              </button>
            )
          })}
        </div>
      )}
      {status === "ongekoppeld" ? (
        <div className="card mt-8 p-6">
          <p className="font-semibold text-ink">Inloggen is nog niet actief</p>
          <p className="mt-2 text-muted">De koppeling met de database is nog niet gemaakt. Zodra dat gebeurd is, kan je hier inloggen.</p>
        </div>
      ) : status === "verstuurd" ? (
        <div className="card mt-8 space-y-3 p-6">
          <p className="font-semibold text-ink">Check je mailbox</p>
          <p className="text-muted">
            {eerste
              ? "Heb ik je account aangemaakt met dit e-mailadres, dan vind je daar zo meteen een mail om je account te activeren. Kijk ook even in je spam."
              : "Hoort dit e-mailadres bij een account, dan vind je daar zo meteen een mail om een nieuw wachtwoord te kiezen. Kijk ook even in je spam."}
          </p>
          <button type="button" className="btn btn-outline" onClick={() => kies("inloggen")}>Terug naar inloggen</button>
        </div>
      ) : modus === "inloggen" ? (
        <form onSubmit={inloggen} className="card mt-4 space-y-4 p-6">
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
          <button type="button" className="text-left text-sm font-semibold text-accent underline" onClick={() => kies("vergeten")}>Wachtwoord vergeten?</button>
        </form>
      ) : (
        <form onSubmit={stuurLink} className="card mt-4 space-y-4 p-6">
          <div>
            <label htmlFor="email" className={LABEL}>E-mailadres</label>
            <input id="email" type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} className={VELD} />
          </div>
          <button type="submit" disabled={status === "bezig"} className="btn btn-primary w-full">
            {status === "bezig" ? "Even geduld..." : eerste ? "Stuur me de activatielink" : "Stuur me een link"}
          </button>
          {!eerste && <button type="button" className="text-left text-sm font-semibold text-accent underline" onClick={() => kies("inloggen")}>Terug naar inloggen</button>}
        </form>
      )}
    </div>
  )
}
