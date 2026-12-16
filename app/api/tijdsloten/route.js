import { NextResponse } from "next/server"
import { gebruikVanRequest } from "../../../lib/server"
import { beschikbareTijden } from "../../../lib/tijdsloten-db"

// Vrije starttijden per dag, zonder te tonen wie er al geboekt heeft.
export async function GET(request) {
  const user = await gebruikVanRequest(request)
  if (!user) return NextResponse.json({ fout: "Niet ingelogd" }, { status: 401 })
  const u = new URL(request.url)
  const dagen = (u.searchParams.get("dagen") || "").split(",").filter((d) => /^\d{4}-\d{2}-\d{2}$/.test(d)).slice(0, 14)
  const duur = Number(u.searchParams.get("duur")) === 60 ? 60 : 30
  if (!dagen.length) return NextResponse.json({ tijden: {} })
  return NextResponse.json({ tijden: await beschikbareTijden(dagen, duur) })
}
