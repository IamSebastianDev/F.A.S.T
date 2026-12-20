import { store } from '../../platform/store'
import { type PartInstance } from '../car/part-instance'
import { CAR_BODIES } from '../defs/car-bodies'
import { CARD } from '../defs/card'
import { CREW } from '../defs/crew'
import { PART } from '../defs/part'
import { PART_MOD } from '../defs/part-mod'
import { PERK } from '../defs/perk'
import { TRACK } from '../defs/track'
import { type Run } from '../season/run'
import { blankStats } from '../stats/blank-stats'
import { blankProfile } from './blank-profile'
import { saveKey } from './save-key'
import { type Save } from './save'

/** A stored season, with whatever it was saved without at its start value. */
const filled = (r: Run): Run => ({
  ...r,
  perks: r.perks ?? [],
  stats: { ...blankStats(), ...r.stats },
  stacks: r.stacks ?? {},
  shop: { ...r.shop, tuning: r.shop.tuning ?? null },
})

const partExists = (p: PartInstance) => !!PART[p.defId] && (!p.mod || !!PART_MOD[p.mod])

/** A stored season is only resumed if everything it refers to still exists. */
const validRun = (r: Run | null): Run | null => {
  try {
    if (!r || !['shop', 'overview', 'perks', 'champion'].includes(r.stage)) return null
    const ok = typeof r.seed === 'number' && CAR_BODIES.some((b) => b.id === r.car?.body) && r.parts.every(partExists) && r.crew.every((c) => CREW[c]) && r.perks.every((p) => PERK[p]) && Array.isArray(r.deck) && r.deck.every((c) => CARD[c]) && Array.isArray(r.shop.cards)
      && r.schedule.every((w) => TRACK[w.trackId] && w.weather.RACE.length === TRACK[w.trackId].laps) && r.shop.parts.every((p) => !p || partExists(p)) && (!r.shop.tuning || PART_MOD[r.shop.tuning])
    return ok ? r : null
  } catch { return null }
}

export const readSave = (i: number): Save | null => {
  try {
    const raw = store.get(saveKey(i))
    if (!raw) return null
    const s = JSON.parse(raw) as Save
    return { v: 1, profile: { ...blankProfile(), ...s.profile }, run: validRun(s.run && filled(s.run)), updated: s.updated ?? 0 }
  } catch { return null }
}
