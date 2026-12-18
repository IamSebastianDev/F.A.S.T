// What a car is worth: how fast it should be on the race ahead and on an average track, and what money can still buy.
import { handSize } from '../../src/game/car/hand-size'
import { interest } from '../../src/game/car/interest'
import { CREW } from '../../src/game/defs/crew'
import { SECTION } from '../../src/game/defs/section'
import { type SectionType } from '../../src/game/defs/section-type'
import { type Weather } from '../../src/game/defs/weather-type'
import { sessionMoney } from '../../src/game/scoring/session-money'
import { drawHand } from '../../src/game/session/draw-hand'
import { seeded } from '../../src/game/session/seeded'
import { shuffle } from '../../src/game/session/shuffle'
import { trackOf } from '../../src/game/season/track-of'
import { type Run } from '../../src/game/season/run'
import { WEEKENDS } from '../../src/game/weekends'
import { cellOf, planLap } from './plan-lap'

type Session = { sections: SectionType[]; weather: Weather[]; weight: number }

const AVERAGE: Session = { sections: Object.keys(SECTION) as SectionType[], weather: ['dry', 'dry'], weight: 0.4 }
/** Assumed while nothing is known about the order: midfield. */
const POS = 3
const FIELD = 6
/** Sessions ahead that income and savings are counted for. */
const HORIZON = 6

const paceOver = (run: Run, { sections, weather }: Session): number => {
  // A defect nobody has seen yet is not priced in.
  const parts = run.parts.map((p) => (p.defect && !p.defectKnown ? { ...p, defect: null } : p))
  const car = { parts, crew: run.crew, money: run.money }
  const laps = weather.map((w, l) =>
    sections.map((_, sec) => cellOf(car, { weather: w, lap: l + 1, laps: weather.length, sections, sec, pos: POS, field: FIELD, condition: 100, streak: sec })),
  )
  const perLap = laps.map((cells) => cells.reduce((sum, c) => sum + c.pace * 1.5, 0))
  // Always the same shuffle, so two cars are compared on the same luck.
  const rng = seeded('estimate', sections.length, weather.length)
  let pile = shuffle(run.deck, rng)
  let condition = 100
  let total = 0
  laps.forEach((cells, l) => {
    const drawn = drawHand(pile, run.deck, handSize(run.crew), rng)
    pile = drawn.pile
    const plan = planLap(cells, drawn.hand, condition, false, perLap.slice(l + 1).reduce((a, b) => a + b, 0))
    condition = plan.condition
    total += plan.pace
  })
  return Math.log(Math.max(1, total / (laps.length * sections.length)))
}

/** `thrift` is what a dollar kept is worth, in log pace. It fades towards the end, when there is nothing left to save for. */
export const estimate = (run: Run, thrift: number): number => {
  const weekend = run.schedule[run.weekend - 1]
  const race: Session = { sections: trackOf(run).sections, weather: weekend.weather.RACE, weight: 0.6 }
  const left = (WEEKENDS - run.weekend) * 3 + (2 - run.sessionIdx)
  const soon = Math.min(left, HORIZON)
  const cash = sessionMoney({ parts: run.parts, crew: run.crew, money: run.money }).reduce((sum, m) => sum + m.amount, 0)
  const salaries = run.crew.reduce((sum, id) => sum + CREW[id].salary, 0) / 3
  const purse = run.money + soon * (interest(run.money, run.crew) + cash - salaries)
  return race.weight * paceOver(run, race) + AVERAGE.weight * paceOver(run, AVERAGE) + thrift * (soon / HORIZON) * purse
}
