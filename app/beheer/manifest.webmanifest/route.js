// Maakt van /beheer een installeerbare app op de gsm (Toevoegen aan startscherm).
export function GET() {
  return Response.json(
    {
      name: "Beheer De Hondenwandelaar",
      short_name: "Aanvragen",
      start_url: "/beheer",
      scope: "/beheer",
      display: "standalone",
      background_color: "#F6F1EA",
      theme_color: "#B54622",
      lang: "nl-BE",
      icons: [
        { src: "/beheer-icoon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
        { src: "/beheer-icoon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      ],
    },
    { headers: { "Content-Type": "application/manifest+json" } }
  )
}
