"use client"

import { Suspense } from "react"
import { useSearchParams } from "next/navigation"
import Inlog from "../../../components/portaal/inlog"

function Inhoud() {
  const naar = useSearchParams().get("naar") === "beheer" ? "/beheer" : "/account"
  return <Inlog modus="activeren" terugNaar={naar} />
}

export default function Pagina() {
  return (
    <div className="full-bleed bg-sand">
      <div className="shell section pt-32 sm:pt-36">
        <Suspense fallback={null}><Inhoud /></Suspense>
      </div>
    </div>
  )
}
