// Balance probe: bots play whole seasons with the game's own rules, to show how hard each weekend is.
//
//   npm run sim                          200 seasons per player, on new seeds every time
//   npm run sim -- 500                   more seasons
//   npm run sim -- --seed 0A3F91C2       the same batch again, to compare before and after a change
//
// The beginner buys the priciest part they can and nothing else. The others know every trait and try everything the shop
// offers on the race ahead, hire crew, trim their cards and restock: perfectly, or with the wrong idea of some items.
// The balance aims for an experienced player with most things unlocked to reach the last weekend 90% of the time.
import { newSeed } from '../src/game/session/new-seed'
import { hash } from '../src/game/session/hash'
import { parseSeed } from '../src/game/session/parse-seed'
import { seedCode } from '../src/game/session/seed-code'
import { WEEKENDS } from '../src/game/weekends'
import { playAll } from './sim/play-all'
import { type Player, type Season } from './sim/play-season'
import { EXPERIENCED, HABITS } from './sim/habits'

const SEASONS = 200
const PLAYERS: Player[] = [
  { name: 'Beginner: buys the priciest part, nothing else' },
  { name: 'Experienced, plays cards one by one', habits: { ...EXPERIENCED, skip: ['planning'] }, unlocked: true },
  { name: 'Experienced, plans every lap', habits: EXPERIENCED, unlocked: true },
  { name: 'Perfect', habits: HABITS, unlocked: true },
]
/** The two experienced players, between whom a real one falls, and how often they should see the last weekend. */
const MEASURED = [1, 2]
const GOAL = 90

const args = process.argv.slice(2)
const flag = args.indexOf('--seed')
const typed = flag < 0 ? null : parseSeed(args[flag + 1] ?? '')
const count = Number(args.find((a, i) => /^\d+$/.test(a) && i !== flag + 1)) || SEASONS
const batch = typed ?? newSeed()
const seeds = Array.from({ length: count }, (_, n) => hash([batch, n]))

const mean = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / Math.max(1, xs.length)
const median = (xs: number[]) => [...xs].sort((a, b) => a - b)[Math.floor(xs.length / 2)] ?? 0
const cell = (text: string | number, width: number) => String(text).padStart(width)
const percent = (part: number, of: number) => (of ? `${Math.round((part / of) * 100)}%` : '–')

const report = (name: string, seasons: Season[]) => {
  console.log(`\n${name}: wins ${percent(seasons.filter((s) => s.won).length, seasons.length)} of seasons`)
  console.log('weekend   started  went out   avg place   median pace   rivals')
  for (let w = 0; w < WEEKENDS; w++) {
    const races = seasons.flatMap((s) => (s.races[w] ? [s.races[w]] : []))
    const out = races.filter((r) => r.place === r.field).length
    const line = [cell(w + 1, 4), cell(percent(races.length, seasons.length), 11), cell(percent(out, races.length), 10)]
    if (races.length) line.push(cell(`${mean(races.map((r) => r.place)).toFixed(1)} of ${races[0].field}`, 12), cell(Math.round(median(races.map((r) => r.pace))), 13), cell(Math.round(median(races.map((r) => r.rivals))), 9))
    console.log(line.join(''))
  }
}

console.log(`${count} seasons per player, batch ${seedCode(batch)} (repeat it with: npm run sim -- ${count} --seed ${seedCode(batch)})`)
const began = performance.now()
const results = await playAll(PLAYERS, seeds)
PLAYERS.forEach((player, i) => report(player.name, results[i]))
const reach = MEASURED.map((i) => (results[i].filter((s) => s.races.length >= WEEKENDS).length / count) * 100)
console.log(`\nGoal: an experienced player reaches weekend ${WEEKENDS} in about ${GOAL}% of seasons. Now: ${Math.round(mean(reach))}% (${reach.map((r) => `${Math.round(r)}%`).join(' and ')}).`)
console.log(`"Went out" is the share of those who started the weekend. Took ${((performance.now() - began) / 1000).toFixed(0)} s.`)
