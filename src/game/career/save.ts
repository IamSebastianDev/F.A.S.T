import { CARD } from '../defs/cards'
import { CREW } from '../defs/crew'
import { PART } from '../defs/parts'
import { TRACK } from '../defs/tracks'
import { type Run } from '../season/run'
import { blankProfile, type Profile } from './profile'

export const SLOTS = 3

export type Save = { v: 1; profile: Profile; run: Run | null; updated: number }

const key = (i: number) => `fast.save.v1.${i}`

const LEGACY = 'fast.knowledge.v1'

/** A stored season is only resumed if everything it refers to still exists. */
const validRun = (r: Run | null): Run | null => {
  try {
    if (!r || (r.stage !== 'shop' && r.stage !== 'overview')) return null
    const ok = typeof r.seed === 'number' && r.parts.every((p) => PART[p.defId]) && r.crew.every((c) => CREW[c]) && Array.isArray(r.deck) && r.deck.every((c) => CARD[c]) && Array.isArray(r.shop.cards)
      && r.schedule.every((w) => TRACK[w.trackId] && w.weather.RACE.length === TRACK[w.trackId].laps) && r.shop.parts.every((p) => !p || PART[p.defId])
    return ok ? r : null
  } catch { return null }
}

export const readSave = (i: number): Save | null => {
  try {
    const raw = localStorage.getItem(key(i))
    if (!raw) return null
    const s = JSON.parse(raw) as Save
    return { v: 1, profile: { ...blankProfile(), ...s.profile }, run: validRun(s.run), updated: s.updated ?? 0 }
  } catch { return null }
}

export const writeSave = (i: number, s: Save) => {
  try { localStorage.setItem(key(i), JSON.stringify(s)) } catch { /* private mode / full */ }
}

export const eraseSave = (i: number) => {
  try { localStorage.removeItem(key(i)) } catch { /* nothing to erase */ }
}

export const readAll = (): (Save | null)[] => Array.from({ length: SLOTS }, (_, i) => readSave(i))

/** Knowledge from before save slots existed moves into slot 1. */
export const migrateLegacy = () => {
  try {
    const raw = localStorage.getItem(LEGACY)
    if (!raw) return
    if (!localStorage.getItem(key(0))) writeSave(0, { v: 1, profile: { ...blankProfile(), ...JSON.parse(raw) }, run: null, updated: Date.now() })
    localStorage.removeItem(LEGACY)
  } catch { /* nothing to migrate */ }
}
