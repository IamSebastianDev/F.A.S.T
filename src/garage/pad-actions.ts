import { type Hint, type PadHandler } from '../input/registry'
import { type Subject } from '../state/subject'
import { buyCardAt, buyPartAt, fire, hire, removeCard, restock, sell, shift } from './moves'

type Owned = Exclude<Subject, { kind: 'weather' | 'hidden' }>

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

export const GARAGE_HINTS: Hint[] = [
  { btn: 'A', text: 'Buy / inspect' },
  { btn: 'X', text: 'Sell / remove' },
  { btn: 'LB RB', text: 'Move part' },
  { btn: 'Y', text: 'Restock' },
]

/** Controller in the garage: A buys, X sells, the bumpers shift a fitted part, Y restocks. */
export const garagePad: PadHandler = (btn, subject) => {
  if (btn === 'y') {
    restock()
    return true
  }
  if (!subject || subject.kind === 'weather' || subject.kind === 'hidden') return false

  if (btn === 'a' && !subject.owned) {
    run(BUY, subject)
    return true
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
