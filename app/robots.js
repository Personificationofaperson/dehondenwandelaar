export default function robots() {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/klantenportaal", "/beheer", "/inloggen", "/beslis/", "/api/"] },
    sitemap: "https://dehondenwandelaar.be/sitemap.xml",
  }
}
