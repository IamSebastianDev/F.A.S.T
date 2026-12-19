// Which card to play: every order of the hand over the rest of the lap is tried, wear included.
import { isWeatherproof } from '../../src/game/car/is-weatherproof'
import { crewBonus } from '../../src/game/car/crew-bonus'
import { weatherFactor } from '../../src/game/car/weather-factor'
import { type Car } from '../../src/game/car/car'
import { CARD } from '../../src/game/defs/card'
import { cardSuits } from '../../src/game/car/card-suits'
import { perkWith } from '../../src/game/car/perk-with'
import { QUALI_LAPS } from '../../src/game/quali-laps'
import { SECTION } from '../../src/game/defs/section'
import { type SectionType } from '../../src/game/defs/section-type'
import { type Weather } from '../../src/game/defs/weather-type'
import { RULES } from '../../src/game/rules'
import { cardFactor } from '../../src/game/scoring/card-factor'
import { scoreSection } from '../../src/game/scoring/score-section'

/** A card that fits everywhere and changes nothing, to see what the car does by itself. */
const NEUTRAL = 'defend'

/** One section as the car drives it without a card's help. */
export type Cell = { section: SectionType; weather: Weather; perks: string[]; pace: number; wear: number; shield: number }

const damage = (condition: number) =>
  condition <= 0 ? RULES.condition.brokenFactor : condition < RULES.condition.damagedBelow ? RULES.condition.damagedFactor : 1

type Where = { weather: Weather; lap: number; laps: number; sections: SectionType[]; sec: number; pos: number; field: number; condition: number; streak: number }

export const cellOf = (car: Car, at: Where): Cell => {
  const section = at.sections[at.sec]
  const s = scoreSection(car, { ...at, section, perLap: at.sections.length, card: NEUTRAL, quali: at.laps === QUALI_LAPS, improvised: false })
  // What a weatherproof card gains on top, where the weather holds the car back.
  const held = isWeatherproof(car, NEUTRAL) ? 1 : weatherFactor(SECTION[section].stat, at.weather, false)
  return { section, weather: at.weather, perks: car.perks, pace: (s.chips * s.mult) / damage(at.condition), wear: s.wear - crewBonus(car.crew, 'repair'), shield: held < 1 ? 1 / held : 1 }
}

/** ×Boost of a card, modifiers included. */
const worth = (id: string, cell: Cell, leading: boolean) => {
  const c = CARD[id]
  const fits = cardSuits(cell.perks, id, cell.section, cell.weather)
  if (!fits) return c.mod === 'adaptable' ? 1 : RULES.missFactor
  const f = cardFactor(id, true, { leading, weather: cell.weather })
  return (c.mod === 'mastered' && f > 1 ? f * f : f) * (c.weatherproof ? cell.shield : 1)
}

/** The best use of a hand over `cells`: which card goes first, the pace it is worth, and the condition left. `after` is the pace still to come at full health. */
export const planLap = (cells: Cell[], hand: string[], condition: number, leading: boolean, after: number): { card: number; pace: number; condition: number } => {
  const n = cells.length
  const gain = cells.map((cell) => hand.map((id) => cell.pace * worth(id, cell, leading)))
  const cost = cells.map((cell) => hand.map((id) => cell.wear + CARD[id].wear * (perkWith(cell.perks, 'cardWear')?.cardWear ?? 1) + (cardSuits(cell.perks, id, cell.section, cell.weather) || CARD[id].mod === 'adaptable' ? 0 : RULES.wear.miss)))
  let best = { value: -1, card: 0, pace: 0, condition }
  const walk = (k: number, used: number, health: number, pace: number, first: number) => {
    if (k === n || used === (1 << hand.length) - 1) {
      const value = pace + after * damage(health)
      if (value > best.value) best = { value, card: first, pace, condition: health }
      return
    }
    const tried: string[] = []
    for (let i = 0; i < hand.length; i++) {
      if (used & (1 << i) || tried.includes(hand[i])) continue
      tried.push(hand[i])
      const ready = Math.min(100, health + (CARD[hand[i]].repair ?? 0))
      walk(k + 1, used | (1 << i), Math.max(0, Math.min(100, ready - cost[k][i])), pace + gain[k][i] * damage(ready), k ? first : i)
    }
  }
  walk(0, 0, condition, 0, 0)
  return best
}
