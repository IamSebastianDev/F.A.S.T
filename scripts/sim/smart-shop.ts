// A player who knows the parts: tries every purchase, place and swap on offer, and takes what helps most for the money.
import { CREW_SLOTS } from '../../src/game/crew-slots'
import { DECK_SIZE } from '../../src/game/deck-size'
import { partSlots } from '../../src/game/car/part-slots'
import { buyCard } from '../../src/game/season/buy-card'
import { buyCrew } from '../../src/game/season/buy-crew'
import { buyPart } from '../../src/game/season/buy-part'
import { fireCrew } from '../../src/game/season/fire-crew'
import { movePartTo } from '../../src/game/season/move-part-to'
import { reroll } from '../../src/game/season/reroll'
import { type Run } from '../../src/game/season/run'
import { sellCard } from '../../src/game/season/sell-card'
import { sellPart } from '../../src/game/season/sell-part'
import { estimate } from './estimate'

/**
 * How careful with money: a kept dollar's worth, the money a restock must leave, and the most paid for one (0 for
 * never). `skip` is what this player does not bother with.
 */
export type Habits = { thrift: number; reserve: number; maxRestock: number; skip?: ('crew' | 'cards')[] }

/** A change has to be worth something, or the bot would shuffle forever. */
const WORTH_IT = 0.004

const distinct = (deck: string[]) => [...new Set(deck)].map((id) => deck.indexOf(id))

/** Everything one step of shopping could lead to. */
const steps = (run: Run, skip: Habits['skip'] = []): Run[] => {
  const out: (Run | null)[] = []
  run.shop.parts.forEach((offer, i) => {
    if (!offer) return
    if (run.parts.length < partSlots(run.crew)) for (let bay = 0; bay <= run.parts.length; bay++) out.push(buyPart(run, i, bay))
    else run.parts.forEach((p, bay) => out.push(buyPart(sellPart(run, p.uid), i, bay)))
  })
  const cards = !skip.includes('cards')
  run.shop.cards.forEach((id, i) => {
    if (!id || !cards) return
    if (run.deck.length < DECK_SIZE.MAX) out.push(buyCard(run, i))
    for (const k of distinct(run.deck)) {
      const bought = buyCard(run, i)
      if (bought) out.push(sellCard(bought, k))
    }
  })
  if (cards && run.deck.length > DECK_SIZE.MIN) for (const k of distinct(run.deck)) out.push(sellCard(run, k))
  if (run.shop.crew && !skip.includes('crew')) {
    if (run.crew.length < CREW_SLOTS) out.push(buyCrew(run))
    else run.crew.forEach((id) => out.push(buyCrew(fireCrew(run, id))))
  }
  return out.filter((r): r is Run => !!r)
}

const best = (runs: Run[], thrift: number, from: number) =>
  runs.reduce<{ run: Run | null; value: number }>(
    (top, run) => {
      const value = estimate(run, thrift)
      return value > top.value ? { run, value } : top
    },
    { run: null, value: from + WORTH_IT },
  )

/** Parts in the order that pays best, one move at a time. */
const arrange = (run: Run, thrift: number): Run => {
  let r = run
  for (let i = 0; i < r.parts.length; i++) {
    const moves = r.parts.flatMap((p, from) => r.parts.map((_, to) => (from === to ? null : movePartTo(r, p.uid, to)))).filter((x): x is Run => !!x)
    const next = best(moves, thrift, estimate(r, thrift))
    if (!next.run) break
    r = next.run
  }
  return r
}

export const smartShop = (run: Run, { thrift, reserve, maxRestock, skip }: Habits): Run => {
  let r = run
  let value = estimate(r, thrift)
  for (;;) {
    const next = best(steps(r, skip), thrift, value)
    if (next.run) {
      r = next.run
      value = next.value
      continue
    }
    if (r.shop.reroll > maxRestock || r.money - r.shop.reroll < reserve) break
    r = reroll(r)!
    value = estimate(r, thrift)
  }
  return arrange(r, thrift)
}
