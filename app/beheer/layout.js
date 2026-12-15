export const metadata = {
  title: "Beheer",
  robots: { index: false, follow: false },
  manifest: "/beheer/manifest.webmanifest",
  appleWebApp: { capable: true, title: "Aanvragen", statusBarStyle: "default" },
  icons: { apple: "/beheer-icoon-192.png" },
}
export const viewport = { themeColor: "#B54622" }
export default function Layout({ children }) { return children }
