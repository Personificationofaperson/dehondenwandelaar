import { NextResponse } from "next/server"
import { gebruikVanRequest, supabaseAdmin } from "../../../lib/server"
import { gratisOver } from "../../../lib/tegoed"

export async function GET(request) {
  const user = await gebruikVanRequest(request)
  if (!user) return NextResponse.json({ fout: "Niet ingelogd" }, { status: 401 })
  return NextResponse.json({ over: await gratisOver(supabaseAdmin(), user.id) })
}
