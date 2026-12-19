// A player who knows the parts: tries every purchase, place, swap and upgrade, and takes what helps most for the money
// and race points.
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
import { scrapCard } from '../../src/game/season/scrap-card'
import { sellPart } from '../../src/game/season/sell-part'
import { upgradePart } from '../../src/game/season/upgrade-part'
import { nextLevel } from '../../src/game/car/next-level'
import { perkWith } from '../../src/game/car/perk-with'
import { seeded } from '../../src/game/session/seeded'
import { estimate } from './estimate'

/**
 * How careful with money: a kept dollar's worth, the money a restock must leave, and the most paid for one (0 for
 * never). `skip` is what this player does not bother with. `misjudge` is how far off their idea of each part, card
 * and crew member can be, in log pace: 0.2 is up to a fifth too good or too bad, and they stay wrong all season.
 */
export type Habits = { thrift: number; reserve: number; maxRestock: number; skip?: ('crew' | 'cards' | 'planning')[]; misjudge?: number }

/** A change has to be worth something, or the bot would shuffle forever. */
const WORTH_IT = 0.004

/** What this player thinks a car is worth: the estimate, and their mistaken opinions of what is on it. */
const judge = (run: Run, { thrift, misjudge = 0 }: Habits) => {
  const value = estimate(run, thrift)
  if (!misjudge) return value
  const wrong = (id: string) => (seeded(run.seed, 'opinion', id)() * 2 - 1) * misjudge
  const sum = (ids: string[], share = 1) => ids.reduce((n, id) => n + wrong(id) * share, 0)
  return value + sum(run.parts.map((p) => p.defId)) + sum(run.crew) + sum(run.deck, 1 / run.deck.length)
}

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
      if (bought) out.push(scrapCard(bought, k))
    }
  })
  if (cards && run.deck.length > DECK_SIZE.MIN) for (const k of distinct(run.deck)) out.push(scrapCard(run, k))
  if (run.shop.crew && !skip.includes('crew')) {
    if (run.crew.length < CREW_SLOTS) out.push(buyCrew(run))
    else run.crew.forEach((id) => out.push(buyCrew(fireCrew(run, id))))
  }
  return out.filter((r): r is Run => !!r)
}

const best = (runs: Run[], habits: Habits, from: number) =>
  runs.reduce<{ run: Run | null; value: number }>(
    (top, run) => {
      const value = judge(run, habits)
      return value > top.value ? { run, value } : top
    },
    { run: null, value: from + WORTH_IT },
  )

/** The upgrade with the best odds: what the car is worth if it holds and if it breaks, weighed by the risk shown in the game. */
const bestUpgrade = (run: Run, habits: Habits) => {
  const wrench = run.wrenchUsed !== run.weekend && !!perkWith(run.perks, 'wrench')
  let top: { uid: string; value: number } | null = null
  for (const part of run.parts) {
    const next = nextLevel(part)
    if (!next || !upgradePart(run, part.uid)) continue
    const at = (level: number) =>
      judge({ ...run, racePoints: run.racePoints - next.cost, parts: run.parts.map((p) => (p === part ? { ...p, level } : p)) }, habits)
    const value = (1 - next.risk) * at(part.level + 1) + (next.risk ? next.risk * at(wrench ? part.level : 0) : 0)
    if (!top || value > top.value) top = { uid: part.uid, value }
  }
  return top
}

/** Parts in the order that pays best, one move at a time. */
const arrange = (run: Run, habits: Habits): Run => {
  let r = run
  for (let i = 0; i < r.parts.length; i++) {
    const moves = r.parts.flatMap((p, from) => r.parts.map((_, to) => (from === to ? null : movePartTo(r, p.uid, to)))).filter((x): x is Run => !!x)
    const next = best(moves, habits, judge(r, habits))
    if (!next.run) break
    r = next.run
  }
  return r
}

export const smartShop = (run: Run, habits: Habits): Run => {
  const { reserve, maxRestock, skip } = habits
  let r = run
  let value = judge(r, habits)
  for (;;) {
    const next = best(steps(r, skip), habits, value)
    const upgrade = bestUpgrade(r, habits)
    if (upgrade && upgrade.value > next.value) {
      r = upgradePart(r, upgrade.uid)!.run
      value = judge(r, habits)
      continue
    }
    if (next.run) {
      r = next.run
      value = next.value
      continue
    }
    if (r.shop.reroll > maxRestock || r.money - r.shop.reroll < reserve) break
    r = reroll(r)!
    value = judge(r, habits)
  }
  return arrange(r, habits)
}
