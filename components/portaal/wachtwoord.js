"use client"

import { useState } from "react"
import { supabaseBrowser } from "../../lib/supabase"
import { VELD, LABEL } from "../../lib/ui"

// Optioneel: wie een wachtwoord instelt, hoeft niet meer elke keer een inlogmail aan te vragen.
export default function WachtwoordKaart() {
  const [open, setOpen] = useState(false)
  const [ww, setWw] = useState("")
  const [melding, setMelding] = useState("")

  async function bewaar(e) {
    e.preventDefault()
    if (ww.length < 8) { setMelding("Kies minstens 8 tekens."); return }
    const { error } = await supabaseBrowser().auth.updateUser({ password: ww })
    if (error) { setMelding("Dat lukte niet, probeer een ander wachtwoord."); return }
    setWw(""); setOpen(false); setMelding("Wachtwoord ingesteld. Voortaan kan je hiermee inloggen.")
  }

  return (
    <div className="card space-y-3 p-6">
      <h2 className="text-xl">Sneller inloggen</h2>
      <p className="text-muted">Stel een wachtwoord in, dan hoef je niet elke keer een inloglink aan te vragen. Dit is optioneel.</p>
      {open ? (
        <form onSubmit={bewaar} className="space-y-3">
          <div>
            <label htmlFor="nieuwww" className={LABEL}>Nieuw wachtwoord</label>
            <input id="nieuwww" type="password" autoComplete="new-password" value={ww} onChange={(e) => setWw(e.target.value)} className={VELD} />
          </div>
          <button type="submit" className="btn btn-primary">Wachtwoord opslaan</button>
        </form>
      ) : (
        <button type="button" className="btn btn-outline" onClick={() => { setOpen(true); setMelding("") }}>Wachtwoord instellen</button>
      )}
      {melding && <p role="status" className="text-sm font-semibold text-moss-deep">{melding}</p>}
    </div>
  )
}
