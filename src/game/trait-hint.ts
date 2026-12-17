import { STAT_NAME } from './defs/stat-name'
import { type Trait } from './defs/trait'

/** What a hidden trait is allowed to tell you. */
export const traitHint = (t: Trait): string => {
  const e = t.effect
  if (e.kind === 'stat') return STAT_NAME[e.stat]
  if (e.kind === 'money') return 'Cash'
  if (e.kind === 'wear') return 'Reliability'
  if (e.kind === 'weatherproof') return 'Weather'
  return 'Pace'
}
