/** @type {import('next').NextConfig} */
module.exports = {
  // Oude links naar /account blijven werken.
  async redirects() {
    return [
      { source: "/account", destination: "/klantenportaal", permanent: true },
      { source: "/account/:pad*", destination: "/klantenportaal/:pad*", permanent: true },
    ]
  },
}
