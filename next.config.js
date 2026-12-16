/** @type {import('next').NextConfig} */
module.exports = {
  // Oude links naar /account blijven werken.
  async redirects() {
    return [
      // Beheer heeft eigen pagina's, de klantpagina's sturen oude beheerlinks door.
      { source: "/klantenportaal/activeren", has: [{ type: "query", key: "naar", value: "beheer" }], destination: "/beheer/activeren", permanent: false },
      { source: "/klantenportaal/vergeten", has: [{ type: "query", key: "naar", value: "beheer" }], destination: "/beheer/vergeten", permanent: false },
      { source: "/account", destination: "/klantenportaal", permanent: true },
      { source: "/account/:pad*", destination: "/klantenportaal/:pad*", permanent: true },
    ]
  },
}
