import { type OnAction } from '../input/on-action-type'
import { run as live } from '../state/run'
import { selected } from '../state/selected'
import { subjectKey } from '../state/subject-key'
import { type Subject } from '../state/subject'
import { buyCardAt } from './buy-card-at'
import { buyPartAt } from './buy-part-at'
import { fire } from './fire'
import { hire } from './hire'
import { removeCard } from './remove-card'
import { restock } from './restock'
import { sell } from './sell'
import { shift } from './shift'
import { tune } from './tune'

type Owned = Exclude<Subject, { kind: 'weather' | 'perk' | 'hidden' }>

const BUY: { [K in Owned['kind']]: (s: Extract<Owned, { kind: K }>) => unknown } = {
  part: (s) => buyPartAt(s.shopIdx!),
  crew: () => hire(),
  card: (s) => buyCardAt(s.idx),
}

const SELL: { [K in Owned['kind']]: (s: Extract<Owned, { kind: K }>) => unknown } = {
  part: (s) => sell(s.part.uid),
  crew: (s) => fire(s.id),
  card: (s) => removeCard(s.idx),
}

const run = (table: typeof BUY, s: Owned) => (table[s.kind] as (s: Owned) => unknown)(s)

/** Actions in the garage: confirm buys and tunes, remove sells, previous and next shift a fitted part, special restocks. */
export const garageAction: OnAction = (action, subject) => {
  if (action === 'special') {
    restock()
    return true
  }
  if (!subject || subject.kind === 'weather' || subject.kind === 'perk' || subject.kind === 'hidden') return false

  if (action === 'confirm' && !subject.owned) {
    run(BUY, subject)
    return true
  }
  // Pressing a part opens it; pressing it again tunes it, if there is something to tune it with.
  if (action === 'confirm' && subject.kind === 'part' && live()?.shop.tuning && subjectKey(selected()) === subjectKey(subject)) {
    tune(subject.part.uid)
    return 'follow'
  }
  if (action === 'remove' && subject.owned) {
    run(SELL, subject)
    return true
  }
  const step = action === 'previous' || action === 'next'
  if (step && subject.owned && subject.kind === 'part') {
    shift(subject.part.uid, action === 'previous' ? -1 : 1)
    return 'follow'
  }
  return false
}
