import { STAT_SHORT } from './defs/stat-short'
import { type Trait } from './defs/trait'
import { fmt } from './fmt'

/** Compact tile caption. `cond` marks effects that are conditional or that scale. */
export const shortTrait = (t: Trait): { text: string; tone: 'base' | 'boost' | 'money' | 'bad' | 'info'; cond: boolean } => {
  const e = t.effect
  const sign = (n: number) => (n >= 0 ? '+' : '−')
  const cond = !!(t.when || t.per)
  if (e.kind === 'stat') return { text: `${sign(e.amount)}${Math.abs(e.amount)} ${STAT_SHORT[e.stat]}`, tone: e.amount < 0 ? 'bad' : 'base', cond }
  if (e.kind === 'mult') return { text: `${sign(e.amount)}${fmt(Math.abs(e.amount))} BOOST`, tone: e.amount < 0 ? 'bad' : 'boost', cond }
  if (e.kind === 'xmult') return { text: `×${fmt(e.amount)} BOOST`, tone: e.amount < 1 ? 'bad' : 'boost', cond }
  if (e.kind === 'money') return { text: `${sign(e.amount)}$${Math.abs(e.amount)}`, tone: e.amount < 0 ? 'bad' : 'money', cond }
  if (e.kind === 'wear') return { text: `+${e.amount} WEAR`, tone: 'bad', cond }
  if (e.kind === 'amp') return { text: `NEXT ×${fmt(e.amount)}`, tone: 'boost', cond: false }
  return { text: 'WX PROOF', tone: 'info', cond: false }
}
