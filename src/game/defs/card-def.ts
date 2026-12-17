import { type SectionType } from './section-type'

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
