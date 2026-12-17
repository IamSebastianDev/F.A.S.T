import cardsJson from '../../content/cards.json'
import { byId } from './by-id'
import { CARD_MODS } from './modifiers'
import { type SectionType } from './sections'

/** A driving card: played on one track section. It pays off when it fits that section. */
export type CardDef = {
  id: string
  /** Label used where space is tight, such as the running order. */
  short: string
  /** Sprite drawn on the card face. */
  icon: string
  name: string
  cost: number
  fits: SectionType[] | 'any'
  /** ×Boost when the card fits. */
  factor: number
  /** Replaces `factor` while leading. */
  factorLeading?: number
  /** Replaces `factor` on a Dry lap. */
  factorDry?: number
  /** Ignore weather penalties on this section. */
  weatherproof?: boolean
  /** Cars behind cannot pass on this section. */
  block?: boolean
  wear: number
  /** Condition restored when played. */
  repair?: number
  color: string
  text: string
  /** Set on a modified card: the card it is a variant of, and its modifier. */
  base?: string
  mod?: string
}

export const CARDS = cardsJson as unknown as CardDef[]

/** Every card with every card modifier, under `id:modifier`. */
const VARIANTS: CardDef[] = CARDS.flatMap((c) => CARD_MODS.map((m) => ({ ...c, id: `${c.id}:${m.id}`, base: c.id, mod: m.id, cost: Math.round(c.cost * m.cost) })))

/** Cards by id, modified ones included. */
export const CARD = byId([...CARDS, ...VARIANTS])

export const cardFits = (id: string, section: SectionType) => CARD[id].fits === 'any' || (CARD[id].fits as SectionType[]).includes(section)
