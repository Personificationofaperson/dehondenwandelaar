"use client"

import { useState } from "react"
import { supabaseBrowser } from "../../lib/supabase"
import { VELD, LABEL } from "../../lib/ui"

// Optioneel: wie een wachtwoord instelt, hoeft niet meer elke keer een inlogmail aan te vragen.
export default function WachtwoordKaart({ gebruiker }) {
  const heeft = Boolean(gebruiker?.user_metadata?.ww)
  const [klaar, setKlaar] = useState(false)
  const [open, setOpen] = useState(!heeft)
  const [ww, setWw] = useState("")
  const [melding, setMelding] = useState("")

  async function bewaar(e) {
    e.preventDefault()
    if (ww.length < 8) { setMelding("Kies minstens 8 tekens."); return }
    const { error } = await supabaseBrowser().auth.updateUser({ password: ww, data: { ww: true } })
    if (error) { setMelding("Dat lukte niet, probeer een ander wachtwoord."); return }
    setWw(""); setOpen(false); setKlaar(true); setMelding("Wachtwoord ingesteld. Voortaan log je in met je e-mailadres en dit wachtwoord.")
  }

  return (
    <div className="card space-y-3 p-6">
      <h2 className="text-xl">{heeft || klaar ? "Wachtwoord wijzigen" : "Kies je wachtwoord"}</h2>
      <p className="text-muted">{heeft || klaar ? "Wil je je wachtwoord veranderen? Dat kan hier." : "Kies een wachtwoord, dan log je voortaan in met je e-mailadres en wachtwoord en heb je geen mail meer nodig."}</p>
      {open ? (
        <form onSubmit={bewaar} className="space-y-3">
          <div>
            <label htmlFor="nieuwww" className={LABEL}>Nieuw wachtwoord</label>
            <input id="nieuwww" type="password" autoComplete="new-password" value={ww} onChange={(e) => setWw(e.target.value)} className={VELD} />
          </div>
          <button type="submit" className="btn btn-primary">Wachtwoord opslaan</button>
        </form>
      ) : (
        <button type="button" className="btn btn-outline" onClick={() => { setOpen(true); setMelding("") }}>Wachtwoord wijzigen</button>
      )}
      {melding && <p role="status" className="text-sm font-semibold text-moss-deep">{melding}</p>}
    </div>
  )
}
