import { euro, TOESLAG_LAST_MINUTE, LAST_MINUTE_UREN } from "./prijzen"

export const REGEL_VOORAF = `Je kan elke dag aanvragen. Boek je minder dan ${LAST_MINUTE_UREN} uur vooraf, dan komt er ${euro(TOESLAG_LAST_MINUTE)} extra per afspraak bij.`
