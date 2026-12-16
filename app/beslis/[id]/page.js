"use client"

import { useEffect, useState } from "react"
import { useParams } from "next/navigation"
import { DIENSTEN_BOEKING } from "../../../lib/intake-vragen"
import { totaalVan } from "../../../lib/tarief"
import { mooieDatum } from "../../../lib/datum"

export default function Beslis() {
  const { id } = useParams()
  const [t, setT] = useState("")
  const [a, setA] = useState(null)
  const [fout, setFout] = useState("")
  const [klaar, setKlaar] = useState("")
  const [bezig, setBezig] = useState(false)

  useEffect(() => {
    const token = new URLSearchParams(window.location.search).get("t") || ""
    setT(token)
    fetch(`/api/beslis?id=${id}&t=${token}`).then(async (r) => {
      const j = await r.json()
      r.ok ? setA(j.aanvraag) : setFout(j.fout)
    })
  }, [id])

  async function beslis(actie) {
    setBezig(true)
    const r = await fetch("/api/beslis", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id, t, actie }) })
    const j = await r.json()
    setBezig(false)
    r.ok ? setKlaar(actie === "goed" ? (j.agenda ? "Goedgekeurd en in je agenda gezet. De klant krijgt een bevestiging." : "Goedgekeurd. De klant krijgt een bevestiging. De agenda is nog niet gekoppeld, zet het er zelf in.") : "Afgekeurd. De klant krijgt hier bericht van.") : setFout(j.fout)
  }

  return (
    <div className="full-bleed bg-sand">
      <div className="shell section pt-32 sm:pt-36">
        <div className="mx-auto max-w-md">
          <span className="eyebrow">Aanvraag beoordelen</span>
          {fout && <p role="alert" className="card mt-6 p-6 font-semibold text-accent">{fout}</p>}
          {klaar && <p role="status" className="card mt-6 p-6 font-semibold text-moss-deep">{klaar}</p>}
          {a && !klaar && !fout && (
            <div className="card mt-6 space-y-4 p-6">
              <h1 className="!text-3xl capitalize">{mooieDatum(a.dag)}</h1>
              <p className="text-ink"><span className="font-semibold">{a.clients?.naam}</span> vraagt {DIENSTEN_BOEKING.find((d) => d.id === a.dienst)?.label?.toLowerCase()} aan.</p>
              {a.toeslag > 0 && <p className="rounded-2xl bg-accent-soft p-3 text-sm font-semibold text-ink">Last-minute: {a.toeslag} euro toeslag, totaal {totaalVan(a)} euro.</p>}
              {a.opmerking && <p className="text-muted">Opmerking: {a.opmerking}</p>}
              {a.status !== "wacht" ? (
                <p className="font-semibold text-muted">Deze aanvraag is al {a.status}.</p>
              ) : (
                <div className="flex gap-3">
                  <button className="btn btn-primary flex-1" disabled={bezig} onClick={() => beslis("goed")}>Goedkeuren</button>
                  <button className="btn btn-outline flex-1" disabled={bezig} onClick={() => beslis("af")}>Afkeuren</button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
