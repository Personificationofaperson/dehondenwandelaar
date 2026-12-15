"use client"


const MAANDEN = ["januari", "februari", "maart", "april", "mei", "juni", "juli", "augustus", "september", "oktober", "november", "december"]
const DAGEN = ["ma", "di", "wo", "do", "vr", "za", "zo"]

export default function Kalender({ maand, onMaand, bezet, gekozen, onToggle, vroegst }) {
  const [jaar, m] = maand.split("-").map(Number)
  const eerste = new Date(Date.UTC(jaar, m - 1, 1))
  const aantal = new Date(Date.UTC(jaar, m, 0)).getUTCDate()
  const start = (eerste.getUTCDay() + 6) % 7
  const cellen = [...Array(start).fill(null), ...Array.from({ length: aantal }, (_, i) => i + 1)]
  const verschuif = (n) => {
    const d = new Date(Date.UTC(jaar, m - 1 + n, 1))
    onMaand(`${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`)
  }
  const dagStr = (d) => `${maand}-${String(d).padStart(2, "0")}`

  return (
    <div className="card p-5 sm:p-6">
      <div className="mb-4 flex items-center justify-between">
        <button type="button" onClick={() => verschuif(-1)} className="btn btn-outline !px-4 !py-2" aria-label="Vorige maand">‹</button>
        <h3 className="capitalize">{MAANDEN[m - 1]} {jaar}</h3>
        <button type="button" onClick={() => verschuif(1)} className="btn btn-outline !px-4 !py-2" aria-label="Volgende maand">›</button>
      </div>
      <div className="grid grid-cols-7 gap-1.5 text-center text-xs font-semibold uppercase tracking-wide text-muted">
        {DAGEN.map((d) => <div key={d}>{d}</div>)}
      </div>
      <div className="mt-2 grid grid-cols-7 gap-1.5">
        {cellen.map((d, i) => {
          if (!d) return <div key={`leeg${i}`} />
          const s = dagStr(d)
          const uit = s < vroegst || bezet.has(s)
          const aan = gekozen.has(s)
          return (
            <button
              key={s}
              type="button"
              disabled={uit}
              onClick={() => onToggle(s)}
              aria-pressed={aan}
              className={`aspect-square rounded-2xl text-sm font-semibold transition ${
                aan ? "bg-accent text-white shadow-soft" : uit ? "cursor-not-allowed text-muted/40 line-through" : "bg-moss-soft text-moss-deep hover:bg-moss hover:text-white"
              }`}
            >
              {d}
            </button>
          )
        })}
      </div>
      <p className="mt-4 text-sm text-muted">Dagen die doorgestreept zijn, zijn te kort dag of al bezet.</p>
    </div>
  )
}
