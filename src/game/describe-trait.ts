import { SECTION } from './defs/section'
import { WEATHER } from './defs/weather'
import { STAT_NAME } from './defs/stat-name'
import { type Trait } from './defs/trait'
import { fmt } from './fmt'

export const describeTrait = (t: Trait): string => {
  const e = t.effect
  let s = ''
  if (e.kind === 'stat') s = `${e.amount >= 0 ? '+' : '−'}${Math.abs(e.amount)} ${STAT_NAME[e.stat]}`
  else if (e.kind === 'base') s = `+${e.amount} Base`
  else if (e.kind === 'mult') s = `${e.amount >= 0 ? '+' : '−'}${fmt(Math.abs(e.amount))} Boost`
  else if (e.kind === 'xmult') s = `×${fmt(e.amount)} Boost`
  else if (e.kind === 'money') s = `${e.amount >= 0 ? '+' : '−'}$${Math.abs(e.amount)}`
  else if (e.kind === 'wear') s = `+${e.amount} wear each lap`
  else if (e.kind === 'amp') s = `The next bay's +Boost counts ×${fmt(e.amount)}`
  else s = 'Ignores weather penalties'
  if (t.per) {
    s += {
      engine: ' per Engine part', part: ' per installed part', defect: ' per defect on your car',
      money5: ' per $5 held', before: ' per part in earlier bays', after: ' per part in later bays',
      streak: ' per fitting card played earlier this lap', kind: ' per part of its kind',
      ahead: ' per car ahead', empty: ' per empty bay', level: ' per part level', point: ' per unspent race point',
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
