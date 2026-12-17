"use client"

import { useEffect, useState } from "react"
import { useParams } from "next/navigation"
import { mooieDatum } from "../../../lib/datum"

export default function Voorstel() {
  const { id } = useParams()
  const [t, setT] = useState("")
  const [a, setA] = useState(null)
  const [fout, setFout] = useState("")
  const [klaar, setKlaar] = useState("")
  const [bezig, setBezig] = useState(false)

  useEffect(() => {
    const token = new URLSearchParams(window.location.search).get("t") || ""
    setT(token)
    fetch(`/api/voorstel?id=${id}&t=${token}`).then(async (r) => {
      const j = await r.json()
      r.ok ? setA(j.aanvraag) : setFout(j.fout)
    })
  }, [id])

  async function antwoord(actie) {
    setBezig(true)
    const r = await fetch("/api/voorstel", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id, t, actie }) })
    const j = await r.json()
    setBezig(false)
    r.ok ? setKlaar(actie === "ja" ? "Top, het staat vast. Je krijgt een bevestiging in je mailbox." : "Oké, dat is genoteerd. Je kan gerust een andere dag of een ander uur aanvragen in je persoonlijke omgeving.") : setFout(j.fout)
  }

  return (
    <div className="full-bleed bg-sand">
      <div className="shell section pt-32 sm:pt-36">
        <div className="mx-auto max-w-md">
          <span className="eyebrow">Ander uur</span>
          {fout && <p role="alert" className="card mt-6 p-6 font-semibold text-accent">{fout}</p>}
          {klaar && <p role="status" className="card mt-6 p-6 font-semibold text-moss-deep">{klaar}</p>}
          {a && !klaar && !fout && (
            <div className="card mt-6 space-y-4 p-6">
              <h1 className="!text-3xl capitalize">{mooieDatum(a.dag)} om {a.starttijd}</h1>
              <p className="text-ink">Hoi {a.naam?.split(" ")[0]}, {a.oorspronkelijke_tijd ? `om ${a.oorspronkelijke_tijd} kan ik helaas niet, maar` : ""} {a.starttijd} uur lukt wel. Past dat voor jou?</p>
              {a.status !== "voorstel" ? (
                <p className="font-semibold text-muted">Dit voorstel is al beantwoord of ingetrokken.</p>
              ) : (
                <div className="flex gap-3">
                  <button className="btn btn-primary flex-1" disabled={bezig} onClick={() => antwoord("ja")}>Past voor mij</button>
                  <button className="btn btn-outline flex-1" disabled={bezig} onClick={() => antwoord("nee")}>Past niet</button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
