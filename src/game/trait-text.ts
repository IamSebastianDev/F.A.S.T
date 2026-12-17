import { SECTION } from './defs/sections'
import { WEATHER } from './defs/weather'
import { STAT_NAME, STAT_SHORT } from './defs/stats'
import { type Trait } from './defs/traits'

const fmt = (n: number) => (Number.isInteger(n) ? String(n) : n.toFixed(2).replace(/0$/, ''))

export const describeTrait = (t: Trait): string => {
  const e = t.effect
  let s = ''
  if (e.kind === 'stat') s = `${e.amount >= 0 ? '+' : '−'}${Math.abs(e.amount)} ${STAT_NAME[e.stat]}`
  else if (e.kind === 'mult') s = `${e.amount >= 0 ? '+' : '−'}${fmt(Math.abs(e.amount))} Boost`
  else if (e.kind === 'xmult') s = `×${fmt(e.amount)} Boost`
  else if (e.kind === 'money') s = `${e.amount >= 0 ? '+' : '−'}$${Math.abs(e.amount)}`
  else if (e.kind === 'wear') s = `+${e.amount} wear each lap`
  else if (e.kind === 'amp') s = `The next bay's +Boost counts ×${fmt(e.amount)}`
  else s = 'Ignores weather penalties'
  if (t.per) {
    s += {
      engine: ' per Engine part', part: ' per installed part', defect: ' per defect on your car',
      dupe: ' per duplicate part', money5: ' per $5 held', before: ' per part in earlier bays', after: ' per part in later bays',
      streak: ' per fitting card played earlier this lap', kind: ' per part of its kind',
    }[t.per]
  }
  if (t.cap) s += ` (max ${fmt(t.cap)})`
  if (e.kind === 'money') s += ' each session'
  const w = t.when
  if (w?.weather) s += w.weather.length > 1 ? ` in ${w.weather.map((x) => WEATHER[x].name).join(' or ')}` : ` in ${WEATHER[w.weather[0]].name} laps`
  if (w?.lap) s += { first: ' on lap 1', final: ' on the final lap', odd: ' on odd laps', late: ' from lap 3 on' }[w.lap]
  if (w?.pos) s += { lead: ' while leading', chase: ' while not leading', last: ' while last' }[w.pos]
  if (w?.bay) s += { first: ' in bay 1', last: ' in the last occupied bay' }[w.bay]
  if (w?.after) s += ` directly after ${w.after === 'Engine' || w.after === 'Aero' || w.after === 'Electronics' ? 'an' : 'a'} ${w.after} part`
  if (w?.section) s += ` in ${w.section.map((x) => SECTION[x].name).join(' and ')} sections`
  if (w?.match != null) s += w.match ? ' when your card fits' : ' when your card does not fit'
  if (w?.state) s += { damaged: ' while Damaged', healthy: ' while Healthy' }[w.state]
  return s
}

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

/** What a hidden trait is allowed to tell you. */
export const traitHint = (t: Trait): string => {
  const e = t.effect
  if (e.kind === 'stat') return STAT_NAME[e.stat]
  if (e.kind === 'money') return 'Cash'
  if (e.kind === 'wear') return 'Reliability'
  if (e.kind === 'weatherproof') return 'Weather'
  return 'Pace'
}
