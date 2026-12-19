import { type PadHandler } from '../input/pad-handler-type'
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
import { upgrade } from './upgrade'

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

/** Controller in the garage: A buys and upgrades, X sells, the bumpers shift a fitted part, Y restocks. */
export const garagePad: PadHandler = (btn, subject) => {
  if (btn === 'y') {
    restock()
    return true
  }
  if (!subject || subject.kind === 'weather' || subject.kind === 'perk' || subject.kind === 'hidden') return false

  if (btn === 'a' && !subject.owned) {
    run(BUY, subject)
    return true
  }
  // Pressing a part opens it; pressing it again upgrades it.
  if (btn === 'a' && subject.kind === 'part' && subjectKey(selected()) === subjectKey(subject)) {
    upgrade(subject.part.uid)
    return 'follow'
  }
  if (btn === 'x' && subject.owned) {
    run(SELL, subject)
    return true
  }
  const bumper = btn === 'lb' || btn === 'rb'
  if (bumper && subject.owned && subject.kind === 'part') {
    shift(subject.part.uid, btn === 'lb' ? -1 : 1)
    return 'follow'
  }
  return false
}
