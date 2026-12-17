import { AI } from '../ai'
import { PLAYER_ID } from '../player-id'
import { cardFits } from '../defs/card-fits'
import { DRIVER } from '../defs/driver'
import { LEGEND } from '../defs/legend'
import { SECTION } from '../defs/section'
import { pick } from './pick'
import { type Rng } from './rng'
import { orderOf } from './order-of'
import { type Session } from './session'

/** Each rival picks a card for the coming section. Stronger drivers read the track better. */
export const aiChoose = (s: Session, rng: Rng = Math.random): Record<string, string> => {
  const out: Record<string, string> = {}
  const order = orderOf(s)
  const section = s.sections[s.sec]
  for (const e of s.entrants) {
    if (e.id === PLAYER_ID) continue
    const pos = order.indexOf(e.id) + 1
    const style = LEGEND[e.id]?.style.kind
    if (style === 'wall' && pos < order.length) {
      out[e.id] = AI.defendCard
      continue
    }
    if (style === 'clean') {
      out[e.id] = SECTION[section].rivalCard
      continue
    }
    const skill = AI.skillBase + (DRIVER[e.id].strength - AI.strengthFloor) * AI.skillPerStrength
    const r = rng()
    if (r < AI.defendChance && pos < order.length) out[e.id] = AI.defendCard
    else if (r < AI.defendChance + AI.draftChance && pos > 1 && cardFits(AI.draftCard, section)) out[e.id] = AI.draftCard
    else if (rng() < skill) out[e.id] = SECTION[section].rivalCard
    else out[e.id] = pick(AI.missCards.filter((c) => !cardFits(c, section)), rng) ?? SECTION[section].rivalCard
  }
  return out
}
