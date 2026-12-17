import cardsJson from '../../content/cards.json'
import { byId } from './by-id'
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
}

export const CARDS = cardsJson as unknown as CardDef[]

export const CARD = byId(CARDS)

export const cardFits = (id: string, section: SectionType) => CARD[id].fits === 'any' || (CARD[id].fits as SectionType[]).includes(section)
