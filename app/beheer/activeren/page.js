import Inlog from "../../../components/portaal/inlog"

export default function Pagina() {
  return (
    <div className="full-bleed bg-sand">
      <div className="shell section !pb-10 pt-28 sm:pt-32 lg:pt-36">
        <Inlog modus="activeren" terugNaar="/beheer" />
      </div>
    </div>
  )
}
