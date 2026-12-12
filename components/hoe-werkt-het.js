import Poot, { PootBadge } from "./poot"

const STAPPEN = [
  {
    nummer: "01",
    titel: "Je stuurt een berichtje",
    tekst:
      "Via WhatsApp of Ring Twice. Vertel kort over je hond en wanneer je hulp zoekt. Ik antwoord meestal dezelfde dag.",
  },
  {
    nummer: "02",
    titel: "We maken kennis, gratis",
    tekst:
      "Ik kom langs, leer je hond en zijn routines kennen en jij leert mij kennen. Er wordt niet gewandeld, het is puur kennismaken. Pas daarna beslis je iets.",
  },
  {
    nummer: "03",
    titel: "De wandelingen starten",
    tekst:
      "Je boekt via Ring Twice, waardoor elke opdracht verzekerd is en de betaling veilig verloopt. Na elke wandeling krijg je een berichtje met foto's en hoe het gegaan is.",
  },
]

export default function HoeWerktHet() {
  return (
    <section id="hoe-werkt-het" className="section">
      <div className="shell">
        <div className="max-w-2xl">
          <span className="eyebrow"><Poot size={13} /> Zo gaat het in zijn werk</span>
          <h2 className="mt-3">Zo werkt de uitlaatservice, stap voor stap</h2>
        </div>

        <ol className="mt-12 grid gap-5 md:grid-cols-3">
          {STAPPEN.map((stap) => (
            /* Het nummer stond eerst half achter de titel. Nu staat het
               erboven als een eigen merkteken, dus de titel blijft leesbaar. */
            <li key={stap.nummer} className="card reveal p-7">
              {/* Het cijfer staat op de zool van een pootafdruk in plaats van
                  in een vierkantje. De zool zit iets onder het midden van het
                  icoon, vandaar de verschuiving. */}
              <span aria-hidden="true" className="relative mb-5 block h-16 w-16">
                <PootBadge
                  size={64}
                  className="absolute inset-0 text-moss-soft"
                  style={{ transform: "rotate(-8deg)" }}
                />
                {/* De zool is een cirkel met haar middelpunt op 66 procent
                    van de hoogte, daar staat het cijfer precies in. */}
                <span
                  className="absolute left-0 right-0 text-center font-display text-lg font-bold leading-none text-moss"
                  style={{ top: "66%", transform: "translateY(-50%)" }}
                >
                  {stap.nummer}
                </span>
              </span>
              <h3>{stap.titel}</h3>
              <p className="mt-3 text-[15px] leading-relaxed text-muted">{stap.tekst}</p>
            </li>
          ))}
        </ol>

      </div>
    </section>
  )
}
