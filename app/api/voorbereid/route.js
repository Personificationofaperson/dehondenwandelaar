import { NextResponse } from "next/server"
import { supabaseAdmin } from "../../../lib/server"

// Zorgt dat het beheeradres zelf kan inloggen, ook de eerste keer.
export async function POST(request) {
  const { email } = await request.json().catch(() => ({}))
  const admin = (process.env.ADMIN_EMAIL || process.env.CONTACT_EMAIL || "").trim().toLowerCase()
  if (admin && String(email || "").trim().toLowerCase() === admin) {
    await supabaseAdmin().auth.admin.createUser({ email: admin, email_confirm: true }).catch(() => {})
  }
  return NextResponse.json({ ok: true })
}
