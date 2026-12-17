"use client"

import { useCallback, useEffect, useMemo, useState } from "react"
import { supabaseBrowser } from "../../lib/supabase"
import { useSessie } from "../../components/portaal/sessie"
import Inlog from "../../components/portaal/inlog"
import VragenFormulier from "../../components/portaal/vragen-formulier"
import WachtwoordKaart from "../../components/portaal/wachtwoord"
import Kalender from "../../components/portaal/kalender"
import { BOEKING_KEUZES, boekingLabel, MIN_DAGEN_VOORAF, VERPLICHTE_VRAGEN } from "../../lib/intake-vragen"
import { vandaag, plusDagen, mooieDatum } from "../../lib/datum"
import { VELD, LABEL } from "../../lib/ui"
import { REGEL_VOORAF } from "../../lib/regels"
import { verdeelToeslag, basisPrijs, totaalVan } from "../../lib/tarief"
import { euro, TOESLAG_LAST_MINUTE } from "../../lib/prijzen"

const TABS = [
  { id: "gegevens", label: "Mijn gegevens" },
  { id: "boeken", label: "Dagen boeken" },
  { id: "aanvragen", label: "Mijn aanvragen" },
]
const STATUS = {
  wacht: { tekst: "Wacht op bevestiging", klas: "bg-accent-soft text-accent" },
  goedgekeurd: { tekst: "Bevestigd", klas: "bg-moss-soft text-moss-deep" },
  afgekeurd: { tekst: "Niet bevestigd", klas: "bg-sand text-muted" },
  voorstel: { tekst: "Ik stel een ander uur voor", klas: "bg-accent-soft text-accent" },
}

export default function Account() {
  const sessie = useSessie()
  if (sessie === undefined) return <Schil><p className="text-muted">Even laden...</p></Schil>
  if (!sessie) {
    return (
      <Schil>
        <Inlog titel="Inloggen" intro="Log in om je gegevens na te kijken en dagen aan te vragen voor de uitlaatservice." terugNaar="/klantenportaal" />
      </Schil>
    )
  }
  return <Schil><Omgeving sessie={sessie} /></Schil>
}

function Schil({ children }) {
  return (
    <div className="full-bleed bg-sand">
      <div className="shell section !pb-10 pt-28 sm:pt-32 lg:pt-36">{children}</div>
    </div>
  )
}

function Omgeving({ sessie }) {
  const sb = supabaseBrowser()
  const [tab, setTab] = useState("gegevens")
  const [klant, setKlant] = useState(undefined)
  const [waarden, setWaarden] = useState({})
  const [origineel, setOrigineel] = useState({})
  const [door, setDoor] = useState({})
  const [aanvragen, setAanvragen] = useState([])
  const [opgeslagen, setOpgeslagen] = useState("")

  const laad = useCallback(async () => {
    const [k, a, r] = await Promise.all([
      sb.from("clients").select("*").eq("id", sessie.user.id).maybeSingle(),
      sb.from("intake_answers").select("*"),
      sb.from("booking_requests").select("*").order("dag", { ascending: false }),
    ])
    setKlant(k.data || null)
    const w = {}, d = {}
    ;(a.data || []).forEach((x) => { w[x.vraag_key] = x.antwoord; d[x.vraag_key] = x.ingevuld_door })
    setWaarden(w); setOrigineel(w); setDoor(d)
    setAanvragen(r.data || [])
  }, [sb, sessie.user.id])
  useEffect(() => { laad() }, [laad])
  useEffect(() => {
    if (klant && !klant.welkom_verstuurd_op) {
      fetch("/api/welkom", { method: "POST", headers: { Authorization: `Bearer ${sessie.access_token}` } }).catch(() => {})
    }
  }, [klant?.id]) // eslint-disable-line

  async function antwoordVoorstel(id, actie) {
    await fetch("/api/voorstel", { method: "POST", headers: { Authorization: `Bearer ${sessie.access_token}`, "Content-Type": "application/json" }, body: JSON.stringify({ id, actie }) })
    laad()
  }

  const open = VERPLICHTE_VRAGEN.filter((v) => !(waarden[v.key] || "").trim()).length

  async function bewaar() {
    const rijen = Object.keys(waarden)
      .filter((k) => (waarden[k] ?? "") !== (origineel[k] ?? ""))
      .map((k) => ({ client_id: sessie.user.id, vraag_key: k, antwoord: waarden[k].trim(), ingevuld_door: "klant", updated_at: new Date().toISOString() }))
    if (!rijen.length) { setOpgeslagen("Er zijn geen wijzigingen."); return }
    const { error } = await sb.from("intake_answers").upsert(rijen)
    setOpgeslagen(error ? "Opslaan is niet gelukt. Probeer het zo opnieuw." : "Bedankt, je gegevens zijn opgeslagen.")
    if (!error) laad()
  }

  if (klant === undefined) return <p className="text-muted">Even laden...</p>
  if (klant === null) {
    return (
      <div className="mx-auto max-w-md">
        <h1>Geen account gevonden</h1>
        <p className="lead mt-4">Dit e-mailadres is niet gekoppeld aan een klantaccount. Neem even contact op, dan los ik het op.</p>
        <button className="btn btn-outline mt-6" onClick={() => sb.auth.signOut()}>Uitloggen</button>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-3xl">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="eyebrow">Persoonlijke omgeving</span>
          <h1 className="mt-2">Hoi {klant.naam.split(" ")[0]}</h1>
        </div>
        <button className="btn btn-outline !py-2" onClick={() => sb.auth.signOut()}>Uitloggen</button>
      </div>

      <div role="tablist" className="mt-8 flex flex-wrap gap-2">
        {TABS.map((t) => (
          <button
            key={t.id}
            role="tab"
            aria-selected={tab === t.id}
            onClick={() => setTab(t.id)}
            className={`rounded-pill px-5 py-2.5 text-sm font-bold transition ${tab === t.id ? "bg-moss text-white shadow-soft" : "bg-white text-muted hover:text-ink"}`}
          >
            {t.label}
            {t.id === "gegevens" && open > 0 && <span className="ml-2 rounded-pill bg-accent px-2 py-0.5 text-xs text-white">{open}</span>}
          </button>
        ))}
      </div>

      <div className="mt-6">
        {tab === "gegevens" && (
          <div className="space-y-6">
            {!sessie.user.user_metadata?.ww && <WachtwoordKaart gebruiker={sessie.user} />}
            <p className="lead">
              {open > 0
                ? `Wat we tijdens de kennismaking bespraken, staat al voor je ingevuld. Kijk even na of het klopt en vul de ${open} open vraag${open === 1 ? "" : "en"} aan.`
                : "Alles is ingevuld. Kijk gerust nog eens na of alles klopt."}
            </p>
            <VragenFormulier values={waarden} door={door} markeerLeeg onChange={(k, v) => { setOpgeslagen(""); setWaarden((w) => ({ ...w, [k]: v })) }} />
            <div className="flex flex-wrap items-center gap-4">
              <button className="btn btn-primary" onClick={bewaar}>Gegevens opslaan</button>
              {opgeslagen && <p role="status" className="text-sm font-semibold text-moss-deep">{opgeslagen}</p>}
            </div>
            {sessie.user.user_metadata?.ww && <WachtwoordKaart gebruiker={sessie.user} />}
          </div>
        )}
        {tab === "boeken" && <Boeken sessie={sessie} onKlaar={() => { laad(); setTab("aanvragen") }} />}
        {tab === "aanvragen" && (
          <div className="space-y-3">
            {aanvragen.length === 0 && <p className="lead">Je hebt nog geen dagen aangevraagd.</p>}
            {aanvragen.map((a) => (
              <div key={a.id} className="card flex flex-wrap items-center justify-between gap-3 p-5">
                <div>
                  <p className="font-display text-lg font-semibold capitalize text-ink">{mooieDatum(a.dag)}{a.starttijd ? ` om ${a.starttijd}` : ""}</p>
                  <p className="text-sm text-muted">{boekingLabel(a)} · {euro(totaalVan(a))}</p>
                </div>
                <span className={`rounded-pill px-3.5 py-1.5 text-sm font-bold ${STATUS[a.status].klas}`}>{STATUS[a.status].tekst}</span>
                {a.status === "voorstel" && (
                  <div className="w-full space-y-3 border-t border-ink/8 pt-3">
                    <p className="text-sm text-ink">{a.oorspronkelijke_tijd ? `Om ${a.oorspronkelijke_tijd} kan ik helaas niet, maar ${a.starttijd} uur lukt wel.` : `${a.starttijd} uur lukt wel.`} Past dat voor jou?</p>
                    <div className="flex gap-2">
                      <button className="btn btn-primary !py-2" onClick={() => antwoordVoorstel(a.id, "ja")}>Past voor mij</button>
                      <button className="btn btn-outline !py-2" onClick={() => antwoordVoorstel(a.id, "nee")}>Past niet</button>
                    </div>
                  </div>
                )}
              </div>
            ))}
            <p className="pt-2 text-sm text-muted">{REGEL_VOORAF}</p>
          </div>
        )}
      </div>
    </div>
  )
}

function Boeken({ sessie, onKlaar }) {
  const vroegst = useMemo(() => plusDagen(vandaag(), MIN_DAGEN_VOORAF), [])
  const [maand, setMaand] = useState(vroegst.slice(0, 7))
  const [bezet, setBezet] = useState(new Set())
  const [gekozen, setGekozen] = useState(new Set())
  const [keuzeId, setKeuzeId] = useState("wandeling-30")
  const [uren, setUren] = useState({})
  const [tijden, setTijden] = useState({})
  const [gratis, setGratis] = useState(0)
  const [fout, setFout] = useState("")
  const [bezig, setBezig] = useState(false)
  const keuze = BOEKING_KEUZES.find((k) => k.id === keuzeId)
  const kop = { Authorization: `Bearer ${sessie.access_token}` }

  useEffect(() => {
    let weg = false
    fetch(`/api/beschikbaarheid?maand=${maand}`, { headers: kop })
      .then((r) => r.json()).then((j) => { if (!weg) setBezet(new Set(j.bezet || [])) }).catch(() => {})
    return () => { weg = true }
  }, [maand, sessie.access_token]) // eslint-disable-line

  useEffect(() => {
    fetch("/api/last-minute", { headers: kop }).then((r) => r.json()).then((j) => setGratis(j.over || 0)).catch(() => {})
  }, [sessie.access_token]) // eslint-disable-line

  const lijst = [...gekozen].sort()
  const sleutel = lijst.join(",")
  const metUur = keuze.dienst === "wandeling"
  useEffect(() => {
    if (!metUur || !sleutel) { setTijden({}); return }
    let weg = false
    fetch(`/api/tijdsloten?dagen=${sleutel}&duur=${keuze.duur}`, { headers: kop })
      .then((r) => r.json()).then((j) => { if (!weg) setTijden(j.tijden || {}) }).catch(() => {})
    return () => { weg = true }
  }, [sleutel, keuzeId, sessie.access_token]) // eslint-disable-line

  // Een gekozen uur dat niet meer vrij is, valt weg.
  useEffect(() => {
    setUren((u) => Object.fromEntries(Object.entries(u).filter(([d, t]) => gekozen.has(d) && (tijden[d] || []).includes(t))))
  }, [tijden]) // eslint-disable-line

  const toggle = (d) => setGekozen((g) => { const n = new Set(g); n.has(d) ? n.delete(d) : n.add(d); return n })

  async function verstuur() {
    setFout(""); setBezig(true)
    const res = await fetch("/api/boeking", {
      method: "POST",
      headers: { ...kop, "Content-Type": "application/json" },
      body: JSON.stringify({ dagen: lijst, dienst: keuze.dienst, duur: keuze.duur, tijden: uren }),
    })
    const j = await res.json()
    setBezig(false)
    if (!res.ok) { setFout(j.fout || "Versturen is niet gelukt."); return }
    onKlaar()
  }

  const toeslagen = verdeelToeslag(lijst, vandaag(), gratis)
  const prijsVan = (d) => basisPrijs(keuze.dienst, keuze.duur) + (toeslagen[d]?.toeslag || 0)
  const totaal = lijst.reduce((t, d) => t + prijsVan(d), 0)
  return (
    <div className="space-y-6">
      <div className="card space-y-4 p-5 sm:p-6">
        <div>
          <label htmlFor="dienst" className={LABEL}>1. Wat wil je boeken?</label>
          <select id="dienst" value={keuzeId} onChange={(e) => setKeuzeId(e.target.value)} className={VELD}>
            {BOEKING_KEUZES.map((k) => <option key={k.id} value={k.id}>{k.label}, {euro(basisPrijs(k.dienst, k.duur))}</option>)}
          </select>
        </div>
        <p className="text-sm text-muted">{REGEL_VOORAF}</p>
      </div>

      <div>
        <p className={`${LABEL} mb-2`}>2. Kies je dag of dagen</p>
        <Kalender maand={maand} onMaand={setMaand} bezet={bezet} gekozen={gekozen} onToggle={toggle} vroegst={vroegst} />
      </div>

      {lijst.length > 0 && (
        <div className="card space-y-4 p-5 sm:p-6">
          <p className={LABEL}>{metUur ? "3. Kies per dag je uur" : "3. Jouw aanvraag"}</p>
          <ul className="space-y-3">
            {lijst.map((d) => {
              const toeslag = toeslagen[d]?.toeslag || 0
              const kwijt = toeslagen[d]?.gratis
              const vrij = tijden[d] || []
              return (
                <li key={d} className="rounded-2xl bg-sand p-4">
                  <div className="flex items-start justify-between gap-3">
                    <p className="font-semibold text-ink">{mooieDatum(d)}</p>
                    <p className="shrink-0 font-semibold text-ink">{euro(prijsVan(d))}</p>
                  </div>
                  {toeslag > 0 && <p className="mt-1 text-sm text-muted">Inclusief {euro(toeslag)} toeslag, want je boekt op dezelfde dag.</p>}
                  {kwijt && <p className="mt-1 text-sm font-semibold text-moss-deep">Je boekt op dezelfde dag, deze keer reken ik geen toeslag aan.</p>}
                  {metUur && (
                    <select
                      aria-label={`Uur voor ${mooieDatum(d)}`}
                      value={uren[d] || ""}
                      onChange={(e) => setUren((u) => ({ ...u, [d]: e.target.value }))}
                      className={`${VELD} mt-3`}
                    >
                      <option value="">Geen voorkeur, ik plan het in waar ik plek heb</option>
                      {vrij.map((t) => <option key={t} value={t}>{t}</option>)}
                    </select>
                  )}
                  <button type="button" onClick={() => toggle(d)} className="mt-3 text-sm font-semibold text-accent underline">Deze dag weghalen</button>
                </li>
              )
            })}
          </ul>
          {metUur && <p className="text-sm text-muted">Je kan boeken tussen 18:00 en 21:30. Past dat niet, kies dan geen voorkeur en stuur me een berichtje op WhatsApp.</p>}
          <div className="flex items-center justify-between border-t border-accent-line pt-4">
            <p className="font-semibold text-ink">Totaal</p>
            <p className="text-lg font-semibold text-ink">{euro(totaal)}</p>
          </div>
        </div>
      )}

      {fout && <p role="alert" className="text-sm font-semibold text-accent">{fout}</p>}
      <div className="space-y-3">
        <button className="btn btn-primary w-full sm:w-auto" disabled={!gekozen.size || bezig} onClick={verstuur}>
          {bezig ? "Even geduld..." : `Aanvraag versturen${gekozen.size ? ` (${gekozen.size})` : ""}`}
        </button>
        <p className="text-sm text-muted">Je aanvraag is pas definitief als ik ze bevestig. Je krijgt dan een mail van mij.</p>
      </div>
    </div>
  )
}
