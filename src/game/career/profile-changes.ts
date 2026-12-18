import { mergeStats } from '../stats/merge-stats'
import { type Stats } from '../stats/stats'
import { type Profile } from './profile'

const add = (list: string[], v: string) => (list.includes(v) ? list : [...list, v])

/**
 * Changes to a career's profile as pure functions: each returns a new profile and leaves the one it was given
 * alone. Game logic works on these; the state layer stores the result (K.replace).
 */
export const profileChanges = {
  learn: (p: Profile, partId: string, trait: number): Profile => ({ ...p, traits: add(p.traits, `${partId}:${trait}`) }),
  unlock: (p: Profile, partId: string): Profile => ({ ...p, unlocked: add(p.unlocked, partId) }),
  best: (p: Profile, weekend: number): Profile => (weekend > p.best ? { ...p, best: weekend } : p),
  title: (p: Profile): Profile => ({ ...p, titles: p.titles + 1 }),
  legends: (p: Profile, beaten: number): Profile => (beaten > p.legends ? { ...p, legends: beaten } : p),
  stats: (p: Profile, season: Stats): Profile => ({ ...p, stats: mergeStats(p.stats, season) }),
}
