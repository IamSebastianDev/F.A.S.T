import { CARDS } from '../defs/cards'
import { CREWS } from '../defs/crews'
import { PARTS } from '../defs/parts'
import { blankProfile } from './blank-profile'
import { type Profile } from './profile'

/** A new career with nothing left to find: all technology in the shop, every trait known. Tracks and legends are still met by racing them. */
export const unlockedProfile = (): Profile => ({
  ...blankProfile(),
  open: true,
  traits: PARTS.flatMap((p) => p.traits.map((_, i) => `${p.id}:${i}`)),
  unlocked: PARTS.filter((p) => p.unlock).map((p) => p.id),
  seen: [...PARTS.map((p) => p.id), ...CARDS.map((c) => `card:${c.id}`), ...CREWS.map((c) => `crew:${c.id}`)],
})
