import { earnedBy } from '../game/achievements/earned-by'
import { type Facts } from '../game/achievements/facts'
import { sfx } from '../fx/sfx'
import { toast } from './toast'
import { achievements } from './achievements'
import { saveProgress } from './save-progress'

/** Earn whatever these facts earn, with a toast for each. */
export const reportFacts = (facts: Facts) => {
  const now = achievements()
  const fresh = earnedBy(facts, (id) => id in now.earned)
  if (!fresh.length) return
  saveProgress({ ...now, earned: { ...now.earned, ...Object.fromEntries(fresh.map((a) => [a.id, Date.now()])) } })
  sfx.trophy()
  for (const a of fresh) toast({ kind: 'achievement', label: 'ACHIEVEMENT', title: a.name, text: a.text })
}
