import { byId } from './by-id'
import { CARD_MODS } from './card-mods'
import { type CardDef } from './card-def'
import { CARDS } from './cards'

/** Every card with every card modifier, under `id:modifier`. */
const VARIANTS: CardDef[] = CARDS.flatMap((c) => CARD_MODS.map((m) => ({ ...c, id: `${c.id}:${m.id}`, base: c.id, mod: m.id, cost: Math.round(c.cost * m.cost) })))

/** Cards by id, modified ones included. */
export const CARD = byId([...CARDS, ...VARIANTS])
