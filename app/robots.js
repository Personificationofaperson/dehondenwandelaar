export default function robots() {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/account", "/beheer", "/beslis/", "/api/"] },
    sitemap: "https://dehondenwandelaar.be/sitemap.xml",
  }
}
