"use client"

import { VRAGEN } from "../../lib/intake-vragen"
import { VELD, LABEL } from "../../lib/ui"

const SPLITS = "; "

// values: { vraag_key: tekst }, door: { vraag_key: 'kimberly' | 'klant' }
export default function VragenFormulier({ values, door = {}, onChange, markeerLeeg = false }) {
  return (
    <div className="space-y-8">
      {VRAGEN.map((groep) => (
        <fieldset key={groep.groep} className="card min-w-0 space-y-5 p-4 sm:space-y-6 sm:p-6">
          <legend className="sr-only">{groep.groep}</legend>
          <h3>{groep.groep}</h3>
          {groep.vragen.map((v) => {
            const waarde = values[v.key] ?? ""
            const leeg = waarde.trim() === ""
            return (
              <div key={v.key}>
                <label htmlFor={v.key} className={LABEL}>
                  {v.label}
                  {markeerLeeg && leeg && v.verplicht !== false && (
                    <span className="ml-2 rounded-pill bg-accent-soft px-2.5 py-0.5 text-xs font-bold text-accent">Nog aan te vullen</span>
                  )}
                </label>
                {v.uitleg && <p className="-mt-1 mb-2 text-sm text-muted">{v.uitleg}</p>}
                <Veld v={v} waarde={waarde} onChange={(w) => onChange(v.key, w)} />
                {markeerLeeg && !leeg && door[v.key] === "kimberly" && (
                  <p className="mt-1 text-xs text-muted">Alvast ingevuld tijdens de kennismaking. Klopt het niet? Pas het gerust aan.</p>
                )}
              </div>
            )
          })}
        </fieldset>
      ))}
    </div>
  )
}

function Veld({ v, waarde, onChange }) {
  if (v.type === "lang") return <textarea id={v.key} rows={3} value={waarde} onChange={(e) => onChange(e.target.value)} className={VELD} />
  if (v.type === "datum") return <input id={v.key} type="date" max={new Date().toISOString().slice(0, 10)} value={waarde} onChange={(e) => onChange(e.target.value)} className={VELD} />
  if (v.type === "tekst") return <input id={v.key} type="text" value={waarde} onChange={(e) => onChange(e.target.value)} className={VELD} />

  const gekozen = waarde ? waarde.split(SPLITS) : []
  const extra = gekozen.filter((g) => !v.opties.includes(g)).join(SPLITS)

  if (v.type === "keuze") {
    const eigen = extra && !v.opties.includes(waarde)
    return (
      <div className="space-y-2" role="radiogroup" aria-labelledby={v.key}>
        {v.opties.map((o) => (
          <Kies key={o} soort="radio" naam={v.key} label={o} aan={waarde === o} onChange={() => onChange(o)} />
        ))}
        {v.anders && (
          <div className="flex items-center gap-3">
            <input type="radio" name={v.key} checked={Boolean(eigen)} onChange={() => onChange(extra || " ")} className="h-5 w-5 shrink-0 accent-[#B54622]" aria-label="Anders" />
            <input type="text" placeholder="Anders, namelijk..." value={eigen ? waarde : ""} onChange={(e) => onChange(e.target.value)} className={`${VELD} min-w-0 flex-1`} />
          </div>
        )}
      </div>
    )
  }

  // meer keuzes mogelijk
  const zet = (lijst, anders) => onChange([...lijst, ...(anders ? [anders] : [])].join(SPLITS))
  const gewone = gekozen.filter((g) => v.opties.includes(g))
  return (
    <div className="space-y-2">
      {v.opties.map((o) => (
        <Kies
          key={o} soort="checkbox" label={o} aan={gewone.includes(o)}
          onChange={() => zet(gewone.includes(o) ? gewone.filter((x) => x !== o) : [...gewone, o], extra)}
        />
      ))}
      {v.anders && (
        <input type="text" placeholder="Anders, namelijk..." value={extra} onChange={(e) => zet(gewone, e.target.value)} className={VELD} />
      )}
    </div>
  )
}

function Kies({ soort, naam, label, aan, onChange }) {
  return (
    <label className="flex cursor-pointer items-center gap-3 rounded-2xl border border-accent-line bg-white px-4 py-3 text-ink has-[:checked]:border-accent has-[:checked]:bg-accent-soft">
      <input type={soort} name={naam} checked={aan} onChange={onChange} className="h-5 w-5 accent-[#B54622]" />
      <span>{label}</span>
    </label>
  )
}
