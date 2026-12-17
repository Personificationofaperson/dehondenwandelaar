// Tijdsloten voor wandelingen. Standaard enkel in de avond, andere uren geef je zelf vrij in /beheer.
export const STANDAARD_VENSTER = { van: "18:00", tot: "21:30" }
const STAP = 30

export const naarMin = (t) => { const [h, m] = t.split(":").map(Number); return h * 60 + m }
export const naarTijd = (n) => `${String(Math.floor(n / 60)).padStart(2, "0")}:${String(n % 60).padStart(2, "0")}`

// Alle starttijden waarop een wandeling van `duur` minuten volledig in een venster past
// en niet botst met bestaande aanvragen (`bezet`: {starttijd, duur}).
export function startTijden(extraVensters, duur, bezet = [], vroegstMin = 0, dicht = []) {
  const uit = new Set()
  // Heeft een dag eigen uren, dan vervangen die de standaardavond.
  for (const v of extraVensters.length ? extraVensters : [STANDAARD_VENSTER]) {
    for (let s = naarMin(v.van); s + duur <= naarMin(v.tot); s += STAP) {
      if (s < vroegstMin) continue
      if (dicht.some((x) => s < naarMin(x.tot) && naarMin(x.van) < s + duur)) continue
      const botst = bezet.some((b) => s < naarMin(b.starttijd) + b.duur && naarMin(b.starttijd) < s + duur)
      if (!botst) uit.add(naarTijd(s))
    }
  }
  return [...uit].sort()
}
