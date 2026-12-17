"use client"

import WachtwoordKaart from "../../components/portaal/wachtwoord"
import { useCallback, useEffect, useState } from "react"
import { supabaseBrowser } from "../../lib/supabase"
import { useSessie } from "../../components/portaal/sessie"
import Inlog from "../../components/portaal/inlog"
import VragenFormulier from "../../components/portaal/vragen-formulier"
import { DIENSTEN_BOEKING, VERPLICHTE_VRAGEN, boekingLabel } from "../../lib/intake-vragen"
import { totaalVan } from "../../lib/tarief"
import { GRATIS_LAST_MINUTE } from "../../lib/prijzen"
import { mooieDatum, vandaag } from "../../lib/datum"
import { VELD, LABEL } from "../../lib/ui"

export default function Beheer() {
  const sessie = useSessie()
  return (
    <div className="full-bleed bg-sand">
      <div className="shell section !pb-10 pt-28 sm:pt-32 lg:pt-36">
        {sessie === undefined ? <p className="text-muted">Even laden...</p>
          : !sessie ? <Inlog titel="Beheer" intro="Log in met je eigen e-mailadres." terugNaar="/beheer" />
          : <Paneel sessie={sessie} />}
      </div>
    </div>
  )
}

function Paneel({ sessie }) {
  const [data, setData] = useState(null)
  const [fout, setFout] = useState("")
  const [open, setOpen] = useState(null) // klant-id, of "nieuw"
  const [melding, setMelding] = useState("")
  const kop = { Authorization: `Bearer ${sessie.access_token}`, "Content-Type": "application/json" }

  const laad = useCallback(async () => {
    const res = await fetch("/api/beheer/klanten", { headers: kop })
    if (res.status === 403) { setFout("Dit e-mailadres heeft geen toegang tot het beheer."); return }
    setData(await res.json())
  }, [sessie.access_token]) // eslint-disable-line
  useEffect(() => { laad() }, [laad])

  async function afrekenen(klant) {
    const res = await fetch(`/api/beheer/klanten/${klant.id}/afrekenen`, { method: "POST", headers: kop })
    setMelding(res.ok ? `Afspraken van ${klant.naam} staan op afgerekend. De teller begint opnieuw.` : "Afrekenen is niet gelukt.")
    laad()
  }

  async function beslis(id, actie, tijd) {
    const res = await fetch("/api/beslis", { method: "POST", headers: kop, body: JSON.stringify({ id, actie, tijd }) })
    const j = await res.json()
    setMelding(res.ok ? (actie === "voorstel" ? "Voorstel verstuurd. De klant krijgt een mail en antwoordt zelf." : actie === "goed" ? (j.agenda ? "Goedgekeurd en in je agenda gezet." : "Goedgekeurd. De agenda is nog niet gekoppeld, zet het er zelf in.") : "Afgekeurd.") : j.fout)
    laad()
  }

  if (fout) return <div><h1>Beheer</h1><p className="lead mt-4">{fout}</p><button className="btn btn-outline mt-6" onClick={() => supabaseBrowser().auth.signOut()}>Uitloggen</button></div>
  if (!data) return <p className="text-muted">Even laden...</p>

  if (open) {
    const huidig = open === "nieuw" ? null : data.klanten.find((k) => k.id === open)
    const antw = huidig ? data.antwoorden.filter((a) => a.client_id === huidig.id) : []
    return (
      <div className="mx-auto max-w-3xl space-y-6">
        <button className="btn btn-outline !py-2" onClick={() => setOpen(null)}>Terug naar overzicht</button>
        <div>
          <span className="eyebrow">Beheer</span><h1 className="mt-2">{huidig ? huidig.naam : "Nieuwe klant"}</h1>
          {!huidig && (
            <button type="button" className="btn btn-primary mt-4 w-full sm:w-auto" onClick={() => document.getElementById("klant-knoppen")?.scrollIntoView({ behavior: "smooth", block: "center" })}>
              Naar de knoppen om toe te voegen ↓
            </button>
          )}
        </div>
        <KlantFormulier key={open} kop={kop} klant={huidig || undefined} antwoorden={antw} onKlaar={(m) => { setOpen(null); if (m) setMelding(m); laad() }} />
      </div>
    )
  }

  const wachtend = data.aanvragen.filter((a) => a.status === "wacht")
  const voorstellen = data.aanvragen.filter((a) => a.status === "voorstel")
  const naam = (id) => data.klanten.find((k) => k.id === id)?.naam || "Onbekend"
  const vandaag = new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Brussels" })
  const tijd = (a) => (a.starttijd ? ` om ${a.starttijd}` : "")
  const eerstvolgende = data.aanvragen
    .filter((a) => a.status === "goedgekeurd" && a.dag >= vandaag)
    .sort((x, y) => x.dag.localeCompare(y.dag) || (x.starttijd || "").localeCompare(y.starttijd || ""))
  // Klant met de meest recente aanvraag staat bovenaan, klanten zonder aanvraag daarna.
  const laatste = (id) => data.aanvragen.filter((a) => a.client_id === id).reduce((m, a) => (a.created_at > m ? a.created_at : m), "")
  const klantenGesorteerd = [...data.klanten].sort((x, y) => (laatste(y.id) || "0" + y.created_at).localeCompare(laatste(x.id) || "0" + x.created_at))
  const STATUS = { wacht: ["Wacht op jou", "text-accent"], goedgekeurd: ["Bevestigd", "text-moss-deep"], afgekeurd: ["Afgekeurd", "text-muted"], voorstel: ["Wacht op klant", "text-accent"] }

  return (
    <div className="mx-auto max-w-4xl space-y-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div><span className="eyebrow">Beheer</span><h1 className="mt-2">Klanten en aanvragen</h1></div>
        <div className="flex gap-3">
          <button className="btn btn-primary !py-2" onClick={() => setOpen("nieuw")}>Nieuwe klant</button>
          <button className="btn btn-outline !py-2" onClick={() => supabaseBrowser().auth.signOut()}>Uitloggen</button>
        </div>
      </div>
      {melding && <p role="status" className="rounded-2xl bg-moss-soft p-4 font-semibold text-moss-deep">{melding}</p>}

      <section>
        <h2>Wacht op jou ({wachtend.length})</h2>
        <div className="mt-4 space-y-3">
          {wachtend.length === 0 && <p className="text-muted">Geen openstaande aanvragen.</p>}
          {wachtend.map((a) => (
            <div key={a.id} className="card flex flex-wrap items-center justify-between gap-3 p-5">
              <div>
                <p className="font-display text-lg font-semibold capitalize text-ink">{mooieDatum(a.dag)}{tijd(a)}</p>
                <p className="text-sm text-muted">{naam(a.client_id)} · {boekingLabel(a)}{a.toeslag > 0 ? ` · ${totaalVan(a)} euro, incl. ${a.toeslag} euro last-minute` : ""}{a.opmerking ? ` · ${a.opmerking}` : ""}</p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button className="btn btn-primary !py-2" onClick={() => beslis(a.id, "goed")}>Goedkeuren</button>
                {a.duur && <VoorstelKnop kop={kop} aanvraag={a} onKies={(tijd) => beslis(a.id, "voorstel", tijd)} />}
                <button className="btn btn-outline !py-2" onClick={() => beslis(a.id, "af")}>Afkeuren</button>
              </div>
            </div>
          ))}
          {voorstellen.map((a) => (
            <div key={a.id} className="card flex flex-wrap items-center justify-between gap-3 p-5">
              <div>
                <p className="font-display text-lg font-semibold capitalize text-ink">{mooieDatum(a.dag)}{tijd(a)}</p>
                <p className="text-sm text-muted">{naam(a.client_id)} · voorstel verstuurd{a.oorspronkelijke_tijd ? `, was ${a.oorspronkelijke_tijd}` : ""} · wacht op antwoord van de klant</p>
              </div>
              <button className="btn btn-outline !py-2" onClick={() => beslis(a.id, "af")}>Afkeuren</button>
            </div>
          ))}
        </div>
      </section>

      <section>
        <h2>Eerstvolgende afspraken ({eerstvolgende.length})</h2>
        <div className="mt-4 space-y-2">
          {eerstvolgende.length === 0 && <p className="text-muted">Geen bevestigde afspraken op komst.</p>}
          {eerstvolgende.map((a) => (
            <div key={a.id} className="card flex flex-wrap items-baseline justify-between gap-2 px-5 py-3">
              <p className="font-display text-lg font-semibold capitalize text-ink">{mooieDatum(a.dag)}{tijd(a)}</p>
              <p className="text-sm text-muted">{naam(a.client_id)} · {boekingLabel(a)}</p>
            </div>
          ))}
        </div>
      </section>

      <TijdslotenBeheer kop={kop} />

      <section>
        <h2>Klanten ({data.klanten.length})</h2>
        <div className="mt-4 space-y-3">
          {data.klanten.length === 0 && <p className="text-muted">Nog geen klanten.</p>}
          {klantenGesorteerd.map((k) => {
            const antw = data.antwoorden.filter((a) => a.client_id === k.id)
            const gevuld = new Set(antw.map((a) => a.vraag_key))
            const ontbreekt = VERPLICHTE_VRAGEN.filter((v) => !gevuld.has(v.key)).length
            const mijn = data.aanvragen.filter((a) => a.client_id === k.id)
            const komend = mijn.filter((a) => a.dag >= vandaag).sort((x, y) => x.dag.localeCompare(y.dag))
            const eerder = mijn.filter((a) => a.dag < vandaag).sort((x, y) => y.dag.localeCompare(x.dag))
            const openstaand = mijn.filter((a) => a.status === "goedgekeurd" && !a.afgerekend)
            const bedrag = openstaand.reduce((t, a) => t + totaalVan(a), 0)
            const regel = (a) => (
              <li key={a.id} className="flex flex-wrap items-baseline justify-between gap-2 text-sm">
                <span className="capitalize text-ink">{mooieDatum(a.dag)}{tijd(a)} <span className="normal-case text-muted">· {boekingLabel(a)}</span></span>
                <span className={`font-semibold ${STATUS[a.status][1]}`}>
                  {a.status === "goedgekeurd" && <span className="mr-2 font-normal text-muted">{totaalVan(a)} euro{a.toeslag > 0 ? `, incl. ${a.toeslag} last-minute` : ""}{a.afgerekend ? ", afgerekend" : ""}</span>}
                  {STATUS[a.status][0]}
                </span>
              </li>
            )
            return (
              <div key={k.id} className="card p-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="font-display text-lg font-semibold text-ink">{k.naam}</p>
                    <p className="text-sm text-muted">{k.email}{k.telefoon ? ` · ${k.telefoon}` : ""}</p>
                    <p className="mt-1 text-sm">
                      <span className={ontbreekt ? "text-accent" : "text-moss-deep"}>{ontbreekt ? `${ontbreekt} vragen nog open` : "Alles ingevuld"}</span>
                      <span className="text-muted"> · {k.uitgenodigd_op ? "uitgenodigd" : "nog niet uitgenodigd"}</span>
                      <span className="text-muted"> · gratis last-minute over: {Math.max(0, (k.gratis_last_minute ?? GRATIS_LAST_MINUTE) - mijn.filter((a) => a.toeslag_gratis && a.status !== "afgekeurd").length)}</span>
                    </p>
                  </div>
                  <button className="btn btn-outline !py-2" onClick={() => setOpen(k.id)}>Openen</button>
                </div>
                {openstaand.length > 0 && (
                  <div className={`mt-3 flex flex-wrap items-center justify-between gap-3 rounded-2xl p-3 ${openstaand.length >= 10 ? "bg-accent-soft" : "bg-sand"}`}>
                    <p className="text-sm font-semibold text-ink">
                      Nog af te rekenen: {bedrag} euro ({openstaand.length} {openstaand.length === 1 ? "afspraak" : "afspraken"})
                      {openstaand.length >= 10 && <span className="text-accent"> · tijd om af te rekenen</span>}
                    </p>
                    <button className="btn btn-outline !py-1.5 !text-sm" onClick={() => afrekenen(k)}>Afgerekend</button>
                  </div>
                )}
                {mijn.length === 0 ? (
                  <p className="mt-3 border-t border-ink/8 pt-3 text-sm text-muted">Nog geen aanvragen.</p>
                ) : (
                  <div className="mt-3 border-t border-ink/8 pt-3">
                    {komend.length > 0 && <ul className="space-y-1.5">{komend.map(regel)}</ul>}
                    {eerder.length > 0 && (
                      <details className={komend.length ? "mt-3" : ""}>
                        <summary className="cursor-pointer text-sm font-semibold text-muted">Eerdere aanvragen ({eerder.length})</summary>
                        <ul className="mt-2 space-y-1.5">{eerder.map(regel)}</ul>
                      </details>
                    )}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </section>

      <WachtwoordKaart gebruiker={sessie.user} />
    </div>
  )
}

// Knop "Ander uur voorstellen": laadt de vrije uren van die dag en toont een keuzelijst.
function VoorstelKnop({ kop, aanvraag, onKies }) {
  const [open, setOpen] = useState(false)
  const [uren, setUren] = useState(null)
  async function toon() {
    setOpen(true)
    const res = await fetch(`/api/beheer/uren?id=${aanvraag.id}`, { headers: kop })
    const j = await res.json()
    setUren(res.ok ? j.tijden : [])
  }
  if (!open) return <button className="btn btn-outline !py-2" onClick={toon}>Ander uur voorstellen</button>
  if (uren === null) return <span className="text-sm text-muted">Even laden...</span>
  if (uren.length === 0) return <span className="text-sm text-muted">Geen ander uur vrij</span>
  return (
    <select className={`${VELD} !py-2`} defaultValue="" onChange={(e) => e.target.value && onKies(e.target.value)} aria-label="Ander uur voorstellen">
      <option value="" disabled>Kies een uur</option>
      {uren.map((u) => <option key={u} value={u}>{u}</option>)}
    </select>
  )
}

function KlantFormulier({ kop, klant, antwoorden = [], onKlaar }) {
  const nieuw = !klant
  const [naam, setNaam] = useState(klant?.naam || "")
  const [email, setEmail] = useState(klant?.email || "")
  const [telefoon, setTelefoon] = useState(klant?.telefoon || "")
  const [waarden, setWaarden] = useState(() => Object.fromEntries(antwoorden.map((a) => [a.vraag_key, a.antwoord])))
  const [door] = useState(() => Object.fromEntries(antwoorden.map((a) => [a.vraag_key, a.ingevuld_door])))
  const [bezig, setBezig] = useState(false)
  const [fout, setFout] = useState("")

  async function opslaan(uitnodigen) {
    setFout(""); setBezig(true)
    const res = nieuw
      ? await fetch("/api/beheer/klanten", { method: "POST", headers: kop, body: JSON.stringify({ naam, email, telefoon, antwoorden: waarden }) })
      : await fetch(`/api/beheer/klanten/${klant.id}`, { method: "PUT", headers: kop, body: JSON.stringify({ naam, telefoon, antwoorden: waarden }) })
    const j = await res.json()
    if (!res.ok) { setFout(j.fout || "Opslaan is niet gelukt."); setBezig(false); return }
    let melding = nieuw ? "Klant aangemaakt." : "Wijzigingen opgeslagen."
    if (uitnodigen) {
      const u = await fetch(`/api/beheer/klanten/${nieuw ? j.id : klant.id}/uitnodigen`, { method: "POST", headers: kop })
      const uj = await u.json()
      melding += u.ok ? " Uitnodiging verstuurd." : ` Uitnodiging niet verstuurd: ${uj.fout}`
    }
    setBezig(false)
    onKlaar(melding)
  }

  async function verwijder() {
    if (!window.confirm(`Weet je zeker dat je ${klant.naam} wilt verwijderen? Account, antwoorden en aanvragen worden definitief gewist.`)) return
    setBezig(true)
    const res = await fetch(`/api/beheer/klanten/${klant.id}`, { method: "DELETE", headers: kop })
    if (!res.ok) { setFout((await res.json()).fout || "Verwijderen is niet gelukt."); setBezig(false); return }
    onKlaar(`${klant.naam} is verwijderd.`)
  }

  const uitnodigKnop = nieuw ? "Klant aanmaken en uitnodigen" : "Opslaan en opnieuw uitnodigen"
  return (
    <div className="space-y-8">
      <fieldset className="card min-w-0 space-y-5 p-4 sm:space-y-6 sm:p-6">
        <legend className="sr-only">Klantgegevens</legend>
        <h3>Klantgegevens</h3>
        <div><label className={LABEL} htmlFor="n">Volledige naam</label><input id="n" value={naam} onChange={(e) => setNaam(e.target.value)} className={VELD} /></div>
        <div><label className={LABEL} htmlFor="e">E-mailadres</label><input id="e" type="email" value={email} disabled={!nieuw} onChange={(e) => setEmail(e.target.value)} className={`${VELD} disabled:opacity-60`} /></div>
        <div><label className={LABEL} htmlFor="t">Telefoonnummer</label><input id="t" value={telefoon} onChange={(e) => setTelefoon(e.target.value)} className={VELD} /></div>
      </fieldset>
      <VragenFormulier values={waarden} door={door} onChange={(k, v) => setWaarden((w) => ({ ...w, [k]: v }))} />
      {fout && <p role="alert" className="font-semibold text-accent">{fout}</p>}
      <div id="klant-knoppen" className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center [&>button]:w-full sm:[&>button]:w-auto">
        {nieuw ? (
          <>
            <button className="btn btn-primary" disabled={bezig || !naam.trim() || !email.trim()} onClick={() => opslaan(true)}>{uitnodigKnop}</button>
            <button className="btn btn-outline" disabled={bezig || !naam.trim() || !email.trim()} onClick={() => opslaan(false)}>Alleen aanmaken</button>
            <button className="btn btn-outline sm:ml-auto" onClick={() => onKlaar()}>Annuleren</button>
          </>
        ) : (
          <>
            <button className="btn btn-primary" disabled={bezig || !naam.trim()} onClick={() => opslaan(false)}>Opslaan</button>
            <button className="btn btn-outline" disabled={bezig || !naam.trim()} onClick={() => opslaan(true)}>{uitnodigKnop}</button>
            <button className="btn sm:ml-auto border-2 border-accent bg-white text-accent hover:bg-accent-soft" disabled={bezig} onClick={verwijder}>Klant verwijderen</button>
          </>
        )}
      </div>
    </div>
  )
}

// Standaard kan enkel 's avonds geboekt worden (18:00 tot 21:30). Hier geef je andere uren vrij.
const MAANDEN_BEHEER = ["januari", "februari", "maart", "april", "mei", "juni", "juli", "augustus", "september", "oktober", "november", "december"]

function TijdslotenBeheer({ kop }) {
  const [lijst, setLijst] = useState([])
  const [maand, setMaand] = useState(vandaag().slice(0, 7))
  const [dag, setDag] = useState("")
  const [fout, setFout] = useState("")
  const laad = useCallback(async () => {
    const res = await fetch("/api/beheer/tijdsloten", { headers: kop })
    if (res.ok) setLijst((await res.json()).tijdsloten)
  }, [kop.Authorization]) // eslint-disable-line
  useEffect(() => { laad() }, [laad])

  const [uren, setUren] = useState([{ van: "18:00", tot: "21:30" }])
  const dagRijen = dag ? lijst.filter((t) => t.dag === dag) : []
  const isDicht = dagRijen.some((t) => t.soort === "dicht")
  const eigenUren = dagRijen.filter((t) => t.soort !== "dicht")
  useEffect(() => {
    setUren(eigenUren.length ? eigenUren.map((t) => ({ van: t.van, tot: t.tot })) : [{ van: "18:00", tot: "21:30" }])
    setFout("")
  }, [dag, lijst]) // eslint-disable-line

  async function wis() {
    for (const t of dagRijen) await fetch(`/api/beheer/tijdsloten?id=${t.id}`, { method: "DELETE", headers: kop })
  }
  async function maak(rijen) {
    for (const r of rijen) {
      const res = await fetch("/api/beheer/tijdsloten", { method: "POST", headers: kop, body: JSON.stringify({ dag, ...r }) })
      if (!res.ok) { setFout((await res.json()).fout || "Opslaan is niet gelukt."); return false }
    }
    return true
  }
  async function bewaar() {
    setFout("")
    await wis()
    await maak(uren.map((u) => ({ soort: "open", van: u.van, tot: u.tot })))
    laad()
  }
  async function dichtZetten() {
    setFout("")
    await wis()
    await maak([{ soort: "dicht", van: "00:00", tot: "24:00" }])
    laad()
  }
  async function standaard() {
    setFout("")
    await wis()
    laad()
  }
  const wijzig = (i, veld, w) => setUren((u) => u.map((x, j) => (j === i ? { ...x, [veld]: w } : x)))

  const [jaar, m] = maand.split("-").map(Number)
  const aantal = new Date(Date.UTC(jaar, m, 0)).getUTCDate()
  const start = (new Date(Date.UTC(jaar, m - 1, 1)).getUTCDay() + 6) % 7
  const cellen = [...Array(start).fill(null), ...Array.from({ length: aantal }, (_, i) => i + 1)]
  const verschuif = (n) => {
    const d = new Date(Date.UTC(jaar, m - 1 + n, 1))
    setMaand(`${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`)
  }
  const op = (d) => lijst.filter((t) => t.dag === d)
  const vandaagStr = vandaag()
  const vandaagMaand = vandaagStr.slice(0, 7)
  const dagLijst = dag ? op(dag) : []

  return (
    <section>
      <h2>Mijn beschikbaarheid</h2>
      <p className="mt-2 text-sm text-muted">Standaard kunnen klanten boeken tussen 18:00 en 21:30. Klik op een dag en stel de uren in waarop je die dag kan (bv. enkel 20:00 tot 21:30, of ook een middag). Klanten zien enkel die uren.</p>
      <div className="card mt-4 space-y-5 p-5">
        <div className="flex items-center justify-between">
          <button type="button" className="btn btn-outline !px-4 !py-2" disabled={maand <= vandaagMaand} onClick={() => verschuif(-1)} aria-label="Vorige maand">‹</button>
          <h3 className="capitalize">{MAANDEN_BEHEER[m - 1]} {jaar}</h3>
          <button type="button" className="btn btn-outline !px-4 !py-2" onClick={() => verschuif(1)} aria-label="Volgende maand">›</button>
        </div>
        <div className="grid grid-cols-7 gap-1.5 text-center text-xs font-semibold uppercase tracking-wide text-muted">
          {["ma", "di", "wo", "do", "vr", "za", "zo"].map((d) => <div key={d}>{d}</div>)}
        </div>
        <div className="grid grid-cols-7 gap-1.5">
          {cellen.map((d, i) => {
            if (!d) return <div key={`leeg${i}`} />
            const s = `${maand}-${String(d).padStart(2, "0")}`
            const items = op(s)
            const dicht = items.some((t) => t.soort === "dicht")
            const open = items.some((t) => t.soort !== "dicht")
            const voorbij = s < vandaagStr
            return (
              <button
                key={s}
                type="button"
                disabled={voorbij}
                onClick={() => setDag(s)}
                aria-pressed={dag === s}
                className={`relative aspect-square rounded-2xl text-sm font-semibold transition ${
                  dag === s ? "bg-accent text-white shadow-soft" : voorbij ? "cursor-not-allowed text-muted/40" : dicht ? "bg-ink/10 text-muted hover:bg-ink/20" : "bg-moss-soft text-moss-deep hover:bg-moss hover:text-white"
                }`}
              >
                {d}
                {(dicht || open) && (
                  <span className="absolute bottom-1.5 left-1/2 flex -translate-x-1/2 gap-1">
                    {open && <span className="h-1.5 w-1.5 rounded-full bg-accent ring-1 ring-white" />}
                    
                  </span>
                )}
              </button>
            )
          })}
        </div>
        <p className="text-sm text-muted">Groen is een gewone dag. Een rood bolletje betekent eigen uren, grijs betekent dat de dag dicht is.</p>

        {dag && (
          <div className="space-y-4 border-t border-ink/8 pt-4">
            <p className="font-semibold capitalize text-ink">{mooieDatum(dag)}</p>
            {isDicht ? (
              <p className="text-sm text-muted">Deze dag is helemaal dicht. Klanten kunnen niet aanvragen.</p>
            ) : (
              <>
                <p className="text-sm text-muted">{eigenUren.length ? "Op deze dag kunnen klanten aanvragen tijdens deze uren:" : "Gewone dag. Pas de uren aan en bewaar om enkel die uren aan te bieden:"}</p>
                {uren.map((u, i) => (
                  <div key={i} className="grid grid-cols-[1fr_1fr_auto] items-end gap-3">
                    <div><label className={LABEL} htmlFor={`ts-van${i}`}>Van</label><input id={`ts-van${i}`} type="time" step="1800" value={u.van} onChange={(e) => wijzig(i, "van", e.target.value)} className={VELD} /></div>
                    <div><label className={LABEL} htmlFor={`ts-tot${i}`}>Tot</label><input id={`ts-tot${i}`} type="time" step="1800" value={u.tot} onChange={(e) => wijzig(i, "tot", e.target.value)} className={VELD} /></div>
                    {uren.length > 1 && <button className="pb-3 text-sm font-semibold text-accent" onClick={() => setUren((x) => x.filter((_, j) => j !== i))}>Weg</button>}
                  </div>
                ))}
                <button className="text-sm font-semibold text-accent underline" onClick={() => setUren((x) => [...x, { van: "12:00", tot: "17:00" }])}>+ Nog een tijdvak (bv. middag)</button>
              </>
            )}
            {fout && <p role="alert" className="text-sm font-semibold text-accent">{fout}</p>}
            <div className="flex flex-wrap gap-2">
              {!isDicht && <button className="btn btn-primary !py-2" onClick={bewaar}>Bewaar uren</button>}
              {!isDicht && <button className="btn btn-outline !py-2" onClick={dichtZetten}>Hele dag dicht</button>}
              {(isDicht || eigenUren.length > 0) && <button className="btn btn-outline !py-2" onClick={standaard}>Terug naar standaard (18:00 tot 21:30)</button>}
            </div>
          </div>
        )}
      </div>
    </section>
  )
}
