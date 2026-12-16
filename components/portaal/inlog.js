"use client"

import { useState } from "react"
import Link from "next/link"
import { supabaseBrowser, portaalGekoppeld } from "../../lib/supabase"
import { VELD, LABEL } from "../../lib/ui"
import Poot from "../poot"

// modus: "inloggen" | "activeren" | "vergeten", elk op een eigen pagina
export default function Inlog({ modus = "inloggen", titel, intro, terugNaar = "/klantenportaal" }) {
  const [email, setEmail] = useState("")
  const [wachtwoord, setWachtwoord] = useState("")
  const [status, setStatus] = useState("idle")
  const [fout, setFout] = useState("")
  const basis = terugNaar === "/beheer" ? "/beheer" : "/klantenportaal"
  const loginHref = terugNaar === "/beheer" ? "/beheer" : "/klantenportaal"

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
    const antwoord = await fetch("/api/inloglink", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: email.trim().toLowerCase(), terugNaar, doel: modus === "activeren" ? "eerste" : "vergeten" }),
    }).then((r) => r.json()).catch(() => ({}))
    if (antwoord.gekend === false) { setStatus("idle"); setFout("Dit e-mailadres is niet gekend als beheerder."); return }
    setStatus("verstuurd")
  }

  const activeren = modus === "activeren"
  const kop = modus === "inloggen" ? titel : activeren ? (terugNaar === "/beheer" ? "Beheer activeren" : "Account activeren") : "Wachtwoord vergeten"
  const beheer = terugNaar === "/beheer"
  const uitleg = modus === "inloggen" ? intro
    : beheer ? "Vul je beheerdersadres in, dan krijg je een mail om je wachtwoord te kiezen."
    : activeren ? "Heb ik na onze kennismaking een account voor je aangemaakt? Vul je e-mailadres in, dan krijg je een mail om je account te activeren en je wachtwoord te kiezen."
    : "Vul je e-mailadres in, dan krijg je een mail met een knop om een nieuw wachtwoord te kiezen."

  return (
    <div className="mx-auto max-w-md lg:grid lg:max-w-5xl lg:grid-cols-2 lg:items-center lg:gap-16">
      <div>
        <span className="eyebrow"><Poot size={13} /> Persoonlijke omgeving</span>
        <h1 className="mt-2 sm:mt-3">{kop}</h1>
        <p className={`lead mt-2 text-base sm:mt-4 ${modus === "inloggen" ? "hidden sm:block" : ""}`}>{uitleg}</p>
      </div>
      <div>
      {status === "ongekoppeld" ? (
        <div className="card mt-5 p-5 sm:p-6 lg:mt-0">
          <p className="font-semibold text-ink">Inloggen is nog niet actief</p>
          <p className="mt-2 text-muted">De koppeling met de database is nog niet gemaakt. Zodra dat gebeurd is, kan je hier inloggen.</p>
        </div>
      ) : status === "verstuurd" ? (
        <div className="card mt-5 space-y-3 p-5 sm:p-6 lg:mt-0">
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
          <form onSubmit={inloggen} className="card mt-5 space-y-3 p-5 sm:space-y-4 sm:p-6 lg:mt-0">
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
            <Link href={`${basis}/vergeten`} className="block text-sm font-semibold text-accent underline">Wachtwoord vergeten?</Link>
          </form>
          <div className="mt-3 flex items-center justify-between gap-3 rounded-2xl border border-accent-line bg-white/60 p-3 sm:p-4">
            <p className="text-sm text-ink"><span className="font-semibold">Nog geen wachtwoord?</span><br className="sm:hidden" /> <span className="text-muted">Activeer eerst je account.</span></p>
            <Link href={`${basis}/activeren`} className="btn btn-outline shrink-0 !px-4 !py-2 text-sm">Account activeren</Link>
          </div>
        </>
      ) : (
        <form onSubmit={stuurLink} className="card mt-5 space-y-3 p-5 sm:space-y-4 sm:p-6 lg:mt-0">
          <div>
            <label htmlFor="email" className={LABEL}>E-mailadres</label>
            <input id="email" type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} className={VELD} />
          </div>
          {fout && <p role="alert" className="text-sm font-semibold text-accent">{fout}</p>}
          <button type="submit" disabled={status === "bezig"} className="btn btn-primary w-full">
            {status === "bezig" ? "Even geduld..." : activeren ? "Stuur me de activatiemail" : "Stuur me een mail"}
          </button>
          <Link href={loginHref} className="block text-sm font-semibold text-accent underline">Terug naar inloggen</Link>
        </form>
      )}
      </div>
    </div>
  )
}
