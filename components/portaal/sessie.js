"use client"

import { useEffect, useState } from "react"
import { supabaseBrowser, portaalGekoppeld } from "../../lib/supabase"

// undefined = nog aan het laden, null = niet ingelogd.
export function useSessie() {
  const [sessie, setSessie] = useState(undefined)
  useEffect(() => {
    if (!portaalGekoppeld) { setSessie(null); return }
    const sb = supabaseBrowser()
    sb.auth.getSession().then(({ data }) => setSessie(data.session))
    const { data } = sb.auth.onAuthStateChange((_e, s) => setSessie(s))
    return () => data.subscription.unsubscribe()
  }, [])
  return sessie
}
