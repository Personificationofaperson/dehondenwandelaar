"use client"

import { Suspense, useState } from "react"
import { useParams } from "next/navigation"
import { supabaseBrowser } from "../../../lib/supabase"
import Poot from "../../../components/poot"

function Inhoud() {
  const { code } = useParams()
  const [status, setStatus] = useState("idle")
  const c = String(code || "")
  const t = c.slice(2)
  const v = c[1] === "s" ? "signup" : "magiclink"
  const naar = c[0] === "b" ? "/beheer" : "/klantenportaal"

  async function inloggen() {
    setStatus("bezig")
    const { error } = await supabaseBrowser().auth.verifyOtp({ token_hash: t, type: v })
    if (error) { setStatus("fout"); return }
    window.location.href = naar
  }

  return (
    <div className="mx-auto max-w-md">
      <span className="eyebrow"><Poot size={13} /> Persoonlijke omgeving</span>
      <h1 className="mt-3">Inloggen</h1>
      <div className="card mt-8 space-y-4 p-6">
        {status === "fout" || !t ? (
          <>
            <p className="font-semibold text-ink">Deze link werkt niet meer</p>
            <p className="text-muted">De link is al gebruikt of verlopen. Vraag gewoon een nieuwe aan.</p>
            <a href={naar} className="btn btn-primary w-full">Nieuwe inloglink aanvragen</a>
          </>
        ) : (
          <>
            <p className="text-muted">Klik op de knop om in te loggen op je persoonlijke omgeving.</p>
            <button type="button" onClick={inloggen} disabled={status === "bezig"} className="btn btn-primary w-full">
              {status === "bezig" ? "Even geduld..." : "Inloggen"}
            </button>
          </>
        )}
      </div>
    </div>
  )
}

export default function Pagina() {
  return (
    <div className="full-bleed bg-sand">
      <div className="shell section pt-32 sm:pt-36">
        <Suspense fallback={<p className="text-muted">Even laden...</p>}>
          <Inhoud />
        </Suspense>
      </div>
    </div>
  )
}
