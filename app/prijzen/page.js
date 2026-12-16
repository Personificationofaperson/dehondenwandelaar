import Link from "next/link"
import Cta from "../../components/cta"
import Poot from "../../components/poot"
import {
  DIENSTEN,
  HONDEN_OPTIES,
  MAX_KM,
  STRAAL_KM,
  TOESLAG_KM,
  TOESLAG_LAST_MINUTE,
  WANDELING_UUR_PRIJS,
  euro,
} from "../../lib/prijzen"

const BASIS = "https://dehondenwandelaar.be"

const wandeling = DIENSTEN.find((d) => d.id === "wandeling")
const dagpakket = DIENSTEN.find((d) => d.id === "dagpakket-1")
const tweedeHond = HONDEN_OPTIES.find((h) => h.aantal === 2)

export const metadata = {
  title: "Wat kost een hondenuitlaatservice? Prijzen 2026",
  description:
    `Een wandeling van 30 minuten kost ${euro(wandeling.prijs)}, zonder reiskost. Alle prijzen van de hondenuitlaatservice in Dilsen-Stokkem, met rekenvoorbeelden.`,
  alternates: { canonical: "/prijzen" },
  openGraph: {
    type: "article",
    locale: "nl_BE",
    url: `${BASIS}/prijzen`,
    siteName: "De Hondenwandelaar",
    title: "Wat kost een hondenuitlaatservice? Prijzen 2026",
    description:
      `Wandeling 30 minuten ${euro(wandeling.prijs)}, dagpakket ${euro(dagpakket.prijs)}, zonder reiskost. Alle tarieven op een rij.`,
  },
}


const VRAGEN = [
  {
    vraag: "Wat kost een hondenuitlaatservice per uur?",
    antwoord: `Een wandeling van 30 minuten kost ${euro(wandeling.prijs)} en een wandeling van een uur ${euro(
      WANDELING_UUR_PRIJS,
    )}, zonder reiskost. Het uur is voordeliger dan twee keer 30 minuten. Je betaalt alleen voor de wandelingen die je afneemt.`,
  },
  {
    vraag: "Rekenen jullie reiskost aan?",
    antwoord: `Nee, tot ${STRAAL_KM} km rond Dilsen-Stokkem staat de prijs vast, waar je ook woont. Woon je tussen ${STRAAL_KM} en ${MAX_KM} km, dan komt er een vaste toeslag van ${euro(TOESLAG_KM)} per wandeling bij.`,
  },
  {
    vraag: "Kan ik last minute boeken?",
    antwoord: `Ja, voor honden die ik al ken. Boek je minder dan 48 uur vooraf, dan komt er ${euro(TOESLAG_LAST_MINUTE)} per wandeling bij. Voor een nieuwe hond plannen we eerst de gratis kennismaking, zodat het daarna wel last minute kan.`,
  },
  {
    vraag: "Wat kost een tweede hond?",
    antwoord: `Een tweede hond kost ${euro(
      tweedeHond.meerprijs,
    )} extra per wandeling. Meer dan twee honden doe ik niet, en een duo vormen we alleen als hun karakters bij elkaar passen.`,
  },
  {
    vraag: "Moet ik een abonnement nemen?",
    antwoord:
      "Nee. Je kan structureel elke week boeken, maar ook eenmalig tijdens een vakantie of gewoon op losse momenten. Er is geen opzegtermijn en geen minimum aantal wandelingen.",
  },
  {
    vraag: "Wat kost de kennismaking?",
    antwoord:
      "Niets. De kennismaking is gratis en vrijblijvend, en ze is verplicht voordat we starten. Ik kom langs om je hond en zijn routines te leren kennen. Er wordt tijdens die kennismaking nog niet gewandeld, dus je betaalt er ook niets voor.",
  },
  {
    vraag: "Hoe en wanneer betaal ik?",
    antwoord:
      "Alles verloopt via Ring Twice. Daardoor is elke opdracht automatisch verzekerd en verloopt de betaling veilig. Geen cash, geen facturen achteraf.",
  },
  {
    vraag: "Wat als ik buiten je werkgebied woon?",
    antwoord:
      `Ik werk tot ${MAX_KM} km rond Dilsen-Stokkem. Zit je er buiten, stuur dan een berichtje, dan kijken we samen wat haalbaar is.`,
  },
]

// Gestructureerde data voor de twee diensten. Bewust geen FAQPage: Google
// toont die sinds 2023 nog maar voor een handvol sites, en geen
// AggregateRating, want reviews die elders verzameld zijn mag je niet als
// markup op je eigen site zetten.
const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: BASIS },
        { "@type": "ListItem", position: 2, name: "Prijzen", item: `${BASIS}/prijzen` },
      ],
    },
    {
      "@type": "Service",
      name: "Hondenuitlaatservice Dilsen-Stokkem",
      serviceType: "Hondenuitlaatservice",
      // Verwijst naar het LocalBusiness-blok dat in de layout staat, in
      // plaats van het bedrijf een tweede keer te beschrijven.
      provider: { "@id": `${BASIS}/#bedrijf` },
      areaServed: {
        "@type": "GeoCircle",
        geoMidpoint: { "@type": "GeoCoordinates", latitude: 51.0347, longitude: 5.7381 },
        geoRadius: MAX_KM * 1000,
      },
      offers: [
        {
          "@type": "Offer",
          name: "Wandeling van 30 minuten",
          price: String(wandeling.prijs),
          priceCurrency: "EUR",
          url: `${BASIS}/prijzen`,
          availability: "https://schema.org/InStock",
        },
        {
          "@type": "Offer",
          name: "Dagpakket, twee bezoeken van 45 minuten",
          price: String(dagpakket.prijs),
          priceCurrency: "EUR",
          url: `${BASIS}/prijzen`,
          availability: "https://schema.org/InStock",
        },
      ],
    },
  ],
}

export default function Prijzen() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* -------------------------- KOP -------------------------- */}
      <section className="pt-[calc(var(--nav-h)+2.5rem)]">
        <div className="shell pb-14">
          <nav aria-label="Kruimelpad" className="mb-6 text-sm text-muted">
            <Link href="/" className="hover:text-accent hover:underline">
              Home
            </Link>
            <span aria-hidden="true" className="px-2">
              /
            </span>
            <span className="font-semibold text-ink">Prijzen</span>
          </nav>

          <h1 className="max-w-3xl">Wat kost een hondenuitlaatservice?</h1>

          {/* De eerste zin geeft meteen het antwoord. Dat is wat een
              zoekmachine of een chatbot eruit licht als iemand vraagt wat
              zo'n dienst kost. */}
          <p className="lead mt-6 max-w-2xl">
            Bij De Hondenwandelaar in Dilsen-Stokkem kost een wandeling van 30 minuten{" "}
            <strong className="text-ink">{euro(wandeling.prijs)}</strong> en een wandeling van een uur{" "}
            <strong className="text-ink">{euro(WANDELING_UUR_PRIJS)}</strong>, zonder reiskost.
            Een dagpakket met twee bezoeken van 45 minuten kost{" "}
            <strong className="text-ink">{euro(dagpakket.prijs)}</strong>. Een tweede
            hond kost {euro(tweedeHond.meerprijs)} extra. De kennismaking is gratis.
          </p>

          <dl className="mt-10 grid max-w-2xl gap-3 sm:grid-cols-3">
            {[
              { cijfer: euro(wandeling.prijs), label: "wandeling van 30 min" },
              { cijfer: euro(dagpakket.prijs), label: "dagpakket, 2 × 45 min" },
              { cijfer: "€ 0", label: "kennismaking" },
            ].map((k) => (
              <div key={k.label} className="rounded-2xl bg-white px-5 py-4 shadow-soft">
                <dt className="sr-only">{k.label}</dt>
                <dd>
                  <span className="block font-display text-3xl leading-none text-accent">
                    {k.cijfer}
                  </span>
                  <span className="mt-1.5 block text-[13px] leading-tight text-muted">
                    {k.label}
                  </span>
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* ------------------------ TARIEVEN ------------------------ */}
      <section className="full-bleed bg-white">
        <div className="shell section">
          <h2>Tarieven van de hondenuitlaatservice</h2>
          <p className="lead mt-4 max-w-2xl">
            Dit zijn de vaste bedragen. Je betaalt niets extra voor de verplaatsing.
          </p>

          <div className="mt-8 overflow-x-auto">
            <table className="w-full min-w-[34rem] border-collapse text-left text-[15px]">
              <caption className="sr-only">
                Tarieven van De Hondenwandelaar, zonder reiskost
              </caption>
              <thead>
                <tr className="border-b-2 border-ink/15">
                  <th scope="col" className="py-3 pr-4 font-bold text-ink">
                    Dienst
                  </th>
                  <th scope="col" className="py-3 pr-4 font-bold text-ink">
                    Duur
                  </th>
                  <th scope="col" className="py-3 pr-4 font-bold text-ink">
                    Prijs
                  </th>
                  <th scope="col" className="py-3 font-bold text-ink">
                    Eenheid
                  </th>
                </tr>
              </thead>
              <tbody className="text-muted">
                <tr className="border-b border-ink/10">
                  <th scope="row" className="py-4 pr-4 font-semibold text-ink">
                    Wandeling
                  </th>
                  <td className="py-4 pr-4">{wandeling.duur}</td>
                  <td className="py-4 pr-4 font-display text-lg text-accent">
                    {euro(wandeling.prijs)}
                  </td>
                  <td className="py-4">{wandeling.eenheid}</td>
                </tr>
                <tr className="border-b border-ink/10">
                  <th scope="row" className="py-4 pr-4 font-semibold text-ink">
                    Wandeling
                  </th>
                  <td className="py-4 pr-4">60 min</td>
                  <td className="py-4 pr-4 font-display text-lg text-accent">
                    {euro(WANDELING_UUR_PRIJS)}
                  </td>
                  <td className="py-4">{wandeling.eenheid}</td>
                </tr>
                <tr className="border-b border-ink/10">
                  <th scope="row" className="py-4 pr-4 font-semibold text-ink">
                    Dagpakket
                  </th>
                  <td className="py-4 pr-4">{dagpakket.duur}</td>
                  <td className="py-4 pr-4 font-display text-lg text-accent">
                    {euro(dagpakket.prijs)}
                  </td>
                  <td className="py-4">{dagpakket.eenheid}</td>
                </tr>
                <tr className="border-b border-ink/10">
                  <th scope="row" className="py-4 pr-4 font-semibold text-ink">
                    Tweede hond
                  </th>
                  <td className="py-4 pr-4">Zelfde wandeling</td>
                  <td className="py-4 pr-4 font-display text-lg text-accent">
                    + {euro(tweedeHond.meerprijs)}
                  </td>
                  <td className="py-4">per wandeling</td>
                </tr>
                <tr className="border-b border-ink/10">
                  <th scope="row" className="py-4 pr-4 font-semibold text-ink">
                    Verder dan {STRAAL_KM} km
                  </th>
                  <td className="py-4 pr-4">Tot {MAX_KM} km rond Dilsen</td>
                  <td className="py-4 pr-4 font-display text-lg text-accent">
                    + {euro(TOESLAG_KM)}
                  </td>
                  <td className="py-4">per wandeling of dagpakket</td>
                </tr>
                <tr className="border-b border-ink/10">
                  <th scope="row" className="py-4 pr-4 font-semibold text-ink">
                    Last minute
                  </th>
                  <td className="py-4 pr-4">Minder dan 48 uur vooraf</td>
                  <td className="py-4 pr-4 font-display text-lg text-accent">
                    + {euro(TOESLAG_LAST_MINUTE)}
                  </td>
                  <td className="py-4">per wandeling, enkel voor honden die ik ken</td>
                </tr>
                <tr>
                  <th scope="row" className="py-4 pr-4 font-semibold text-ink">
                    Kennismaking
                  </th>
                  <td className="py-4 pr-4">Ongeveer 30 min</td>
                  <td className="py-4 pr-4 font-display text-lg text-accent">Gratis</td>
                  <td className="py-4">eenmalig, verplicht</td>
                </tr>
              </tbody>
            </table>
          </div>

          <p className="mt-8 max-w-2xl rounded-2xl border border-ink/12 bg-accent-soft px-6 py-5 text-[15px] leading-relaxed text-muted">
            <strong className="text-ink">Geen reiskost tot {STRAAL_KM} km.</strong> Je
            betaalt het bedrag dat er staat. Woon je tussen {STRAAL_KM} en {MAX_KM} km van
            Dilsen-Stokkem, dan komt er {euro(TOESLAG_KM)} bij.
          </p>
        </div>
      </section>

      {/* --------------------- REKENVOORBEELDEN --------------------- */}
      <section className="shell section">
        <h2>Wat betaal je in totaal?</h2>
        <p className="lead mt-4 max-w-2xl">
          Hetzelfde bedrag voor elk adres binnen {STRAAL_KM} km rond Dilsen-Stokkem. Twee
          honden samen kosten {euro(tweedeHond.meerprijs)} extra per
          wandeling.
        </p>

        <h3 className="mt-10">Twee veelvoorkomende situaties</h3>
        <div className="mt-6 grid gap-5 md:grid-cols-2">
          <div className="card p-7">
            <h4>Structureel, twee keer per week</h4>
            <p className="mt-3 text-[15px] leading-relaxed text-muted">
              Eén hond, twee wandelingen van 30 minuten per week, telkens{" "}
              {euro(wandeling.prijs)}.
            </p>
            <p className="mt-4 font-display text-3xl text-accent">
              {euro(2 * wandeling.prijs)}
              <span className="ml-2 font-body text-sm font-semibold text-muted">
                per week
              </span>
            </p>
          </div>

          <div className="card p-7">
            <h4>Eén lange dag van huis</h4>
            <p className="mt-3 text-[15px] leading-relaxed text-muted">
              Eén hond, een dagpakket met twee bezoeken van 45 minuten,
              &apos;s ochtends en &apos;s avonds.
            </p>
            <p className="mt-4 font-display text-3xl text-accent">
              {euro(dagpakket.prijs)}
              <span className="ml-2 font-body text-sm font-semibold text-muted">
                voor die dag
              </span>
            </p>
          </div>
        </div>

        {/* Eerlijk zijn over wanneer een pension logischer is. Wie een week
            weg is en dit zelf uitrekent, schrikt van het totaal en haakt af
            zonder te weten waarom het duurder is. */}
        <p className="mt-8 max-w-2xl rounded-2xl border border-ink/12 bg-accent-soft px-6 py-5 text-[15px] leading-relaxed text-muted">
          <strong className="text-ink">Ben je een hele week weg?</strong> Dan is een
          hondenpension goedkoper, en dat zeg ik er liever meteen bij. Het dagpakket is
          bedoeld voor losse dagen dat je van huis bent, en voor baasjes die hun hond
          liever in zijn eigen omgeving houden dan in een kennel.
        </p>
      </section>

      {/* --------------------- WAT ZIT ERIN --------------------- */}
      <section className="shell section">
        <h2>Wat zit er in de prijs?</h2>

        <div className="mt-8 grid gap-8 md:grid-cols-2">
          <div>
            <h3 className="text-xl">Inbegrepen</h3>
            <ul className="mt-4 space-y-3 text-[15px] leading-relaxed text-muted">
              {[
                "Een wandeling op maat van je hond, solo of in een vast duo",
                "Een gratis kennismaking vooraf, zonder verplichting",
                "Een bericht met foto's na elke wandeling",
                "Verzekering via Ring Twice op elke opdracht",
                "Poepzakjes, water bij warm weer en een handdoek bij regen",
              ].map((punt) => (
                <li key={punt} className="flex gap-3">
                  <Poot size={15} className="mt-1 shrink-0 text-accent" />
                  <span>{punt}</span>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-xl">Niet inbegrepen</h3>
            <ul className="mt-4 space-y-3 text-[15px] leading-relaxed text-muted">
              <li>Hondenoppas of verblijf, dat bied ik niet meer aan</li>
              <li>Groepswandelingen, ik wandel met hoogstens twee honden</li>
              <li>Bezoeken buiten {MAX_KM} km rond Dilsen-Stokkem</li>
            </ul>
          </div>
        </div>
      </section>

      {/* ----------------------- VEELGESTELD ----------------------- */}
      <section className="full-bleed bg-white">
        <div className="shell section">
          <h2>Veelgestelde vragen over de prijzen</h2>

          <dl className="mt-8 max-w-3xl divide-y divide-ink/10 border-y border-ink/10">
            {VRAGEN.map((v) => (
              <div key={v.vraag} className="py-6">
                <dt className="font-display text-lg text-ink">{v.vraag}</dt>
                <dd className="mt-2 text-[15px] leading-relaxed text-muted">
                  {v.antwoord}
                </dd>
              </div>
            ))}
          </dl>

          <p className="mt-8 text-[15px] text-muted">
            Staat je vraag er niet bij? Kijk op de{" "}
            <Link href="/" className="font-bold text-accent underline underline-offset-4">
              homepage van de hondenuitlaatservice
            </Link>{" "}
            of stuur gewoon een berichtje.
          </p>
        </div>
      </section>

      <Cta />
    </>
  )
}
