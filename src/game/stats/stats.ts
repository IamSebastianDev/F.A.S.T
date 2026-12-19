import { type CardUse } from './card-use'

/**
 * What has been done, counted: for one season in its run, and for all finished seasons in the career's profile.
 * `cards`, `parts` and `crew` are by definition id; a modified card counts as the card it is a variant of.
 */
export type Stats = {
  sessions: number
  races: number
  wins: number
  podiums: number
  sections: number
  /** Sections driven with a card that fit. */
  fits: number
  flawlessLaps: number
  breakdowns: number
  earned: number
  spent: number
  restocks: number
  partsBought: number
  partsSold: number
  partsUpgraded: number
  /** Upgrades that broke the part instead. */
  partsBroken: number
  /** Upgrades that would have, but for a lucky wrench. */
  partsSaved: number
  cardsBought: number
  crewHired: number
  /** The fastest section: its pace, the card played and the track. */
  bestSection: { pace: number; card: string; track: string } | null
  cards: Record<string, CardUse>
  /** Sessions driven with each part fitted. */
  parts: Record<string, number>
  /** Sessions driven with each crew member hired. */
  crew: Record<string, number>
}
