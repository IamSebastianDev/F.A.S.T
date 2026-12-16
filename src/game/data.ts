// ───────────────────────── Types ─────────────────────────
export type StatKey = 'power' | 'accel' | 'top' | 'handling' | 'braking' | 'reliability'
export type PerfKey = Exclude<StatKey, 'reliability'>
export type Weather = 'dry' | 'hot' | 'cold' | 'rain' | 'wind' | 'storm'
export type Rarity = 'common' | 'uncommon' | 'rare' | 'legendary'
export type Category = 'Engine' | 'Aero' | 'Tires' | 'Chassis' | 'Brakes' | 'Electronics'

export interface When {
  weather?: Weather[]
  lap?: 'first' | 'final' | 'odd' | 'late'
  pos?: 'lead' | 'chase' | 'last'
  state?: 'damaged' | 'healthy'
  /** Where the part is bolted. */
  bay?: 'first' | 'last'
  /** Category of the part in the bay directly before this one. */
  after?: Category
}
export type Per = 'engine' | 'part' | 'defect' | 'dupe' | 'money5' | 'before' | 'after'

export type Effect =
  | { kind: 'stat'; stat: StatKey; amount: number }
  | { kind: 'mult'; amount: number }
  | { kind: 'xmult'; amount: number }
  | { kind: 'money'; amount: number }
  | { kind: 'wear'; amount: number }
  | { kind: 'weatherproof' }
  /** Multiplies the +Boost of the part in the next bay. */
  | { kind: 'amp'; amount: number }

export interface Trait {
  effect: Effect
  when?: When
  per?: Per
  cap?: number
}

export interface PartDef {
  id: string
  name: string
  category: Category
  rarity: Rarity
  cost: number
  traits: Trait[]
  /** Hidden tech: cryptic hint shown in the collection until unlocked. */
  locked?: string
}

export interface DefectDef {
  id: string
  name: string
  trait: Trait
  counter: string
}

export interface CrewDef {
  id: string
  name: string
  role: string
  cost: number
  salary: number
  text: string
  hue: string
}

export interface CommandDef {
  id: string
  name: string
  cost: number
  text: string
  factor: number
  wear: number
  color: string
}

export interface TrackDef {
  id: string
  name: string
  note: string
  laps: number
  weights: Record<PerfKey, number>
  weather: Weather[]
  path: [number, number][]
}

export interface DriverDef {
  id: string
  name: string
  code: string
  color: string
  profile: Record<PerfKey, number>
  strength: number
}

// ───────────────────────── Stats ─────────────────────────
export const PERF: PerfKey[] = ['power', 'accel', 'top', 'handling', 'braking']
export const STATS: StatKey[] = ['power', 'accel', 'top', 'handling', 'braking', 'reliability']
export const STAT_NAME: Record<StatKey, string> = {
  power: 'Power', accel: 'Accel', top: 'Top Speed', handling: 'Handling', braking: 'Braking', reliability: 'Reliability',
}
export const STAT_SHORT: Record<StatKey, string> = {
  power: 'PWR', accel: 'ACC', top: 'TOP', handling: 'HDL', braking: 'BRK', reliability: 'REL',
}
export const BASE_STATS: Record<StatKey, number> = {
  power: 30, accel: 30, top: 30, handling: 30, braking: 30, reliability: 30,
}

// ───────────────────────── Weather ─────────────────────────
export const WEATHER: Record<Weather, { name: string; rule: string; w: Partial<Record<PerfKey, number>>; wear: number; color: string }> = {
  dry: { name: 'Dry', rule: 'No effect.', w: {}, wear: 1, color: '#ffcd75' },
  hot: { name: 'Hot', rule: 'Wear ×2.', w: {}, wear: 2, color: '#ef7d57' },
  cold: { name: 'Cold', rule: 'Power ×1.5 · Handling ×½', w: { power: 1.5, handling: 0.5 }, wear: 1, color: '#73eff7' },
  rain: { name: 'Rain', rule: 'Handling ×2 · Top Speed ×½', w: { handling: 2, top: 0.5 }, wear: 1, color: '#41a6f6' },
  wind: { name: 'Wind', rule: 'Top Speed ×2 · Braking ×½', w: { top: 2, braking: 0.5 }, wear: 1, color: '#94b0c2' },
  storm: { name: 'EM Storm', rule: 'All +Boost doubled · Wear ×2', w: {}, wear: 2, color: '#a7f070' },
}

// ───────────────────────── Trait builders ─────────────────────────
const st = (stat: StatKey, amount: number, when?: When, per?: Per): Trait => ({ effect: { kind: 'stat', stat, amount }, when, per })
const mu = (amount: number, when?: When, per?: Per, cap?: number): Trait => ({ effect: { kind: 'mult', amount }, when, per, cap })
const xm = (amount: number, when?: When): Trait => ({ effect: { kind: 'xmult', amount }, when })
const amp = (amount: number): Trait => ({ effect: { kind: 'amp', amount } })
const cash = (amount: number, per?: Per): Trait => ({ effect: { kind: 'money', amount }, per })
const wear = (amount: number): Trait => ({ effect: { kind: 'wear', amount } })

const fmt = (n: number) => (Number.isInteger(n) ? String(n) : n.toFixed(2).replace(/0$/, ''))

export function describeTrait(t: Trait): string {
  const e = t.effect
  let s = ''
  if (e.kind === 'stat') s = `${e.amount >= 0 ? '+' : '−'}${Math.abs(e.amount)} ${STAT_NAME[e.stat]}`
  else if (e.kind === 'mult') s = `${e.amount >= 0 ? '+' : '−'}${fmt(Math.abs(e.amount))} Boost`
  else if (e.kind === 'xmult') s = `×${fmt(e.amount)} Boost`
  else if (e.kind === 'money') s = `${e.amount >= 0 ? '+' : '−'}$${Math.abs(e.amount)}`
  else if (e.kind === 'wear') s = `+${e.amount} wear each lap`
  else if (e.kind === 'amp') s = `The next bay's +Boost counts ×${fmt(e.amount)}`
  else s = 'Ignores weather penalties'
  if (t.per) {
    s += {
      engine: ' per Engine part', part: ' per installed part', defect: ' per defect on your car',
      dupe: ' per duplicate part', money5: ' per $5 held', before: ' per part in earlier bays', after: ' per part in later bays',
    }[t.per]
  }
  if (t.cap) s += ` (max ${fmt(t.cap)})`
  if (e.kind === 'money') s += ' each session'
  const w = t.when
  if (w?.weather) s += w.weather.length > 1 ? ` in ${w.weather.map((x) => WEATHER[x].name).join(' or ')}` : ` in ${WEATHER[w.weather[0]].name} laps`
  if (w?.lap) s += { first: ' on lap 1', final: ' on the final lap', odd: ' on odd laps', late: ' from lap 3 on' }[w.lap]
  if (w?.pos) s += { lead: ' while leading', chase: ' while not leading', last: ' while last' }[w.pos]
  if (w?.bay) s += { first: ' in bay 1', last: ' in the last occupied bay' }[w.bay]
  if (w?.after) s += ` directly after ${w.after === 'Engine' || w.after === 'Aero' || w.after === 'Electronics' ? 'an' : 'a'} ${w.after} part`
  if (w?.state) s += { damaged: ' while Damaged', healthy: ' while Healthy' }[w.state]
  return s
}

/** What a hidden trait is allowed to tell you. */
export function traitHint(t: Trait): string {
  const e = t.effect
  if (e.kind === 'stat') return STAT_NAME[e.stat]
  if (e.kind === 'money') return 'Cash'
  if (e.kind === 'wear') return 'Reliability'
  if (e.kind === 'weatherproof') return 'Weather'
  return 'Pace'
}

// ───────────────────────── Parts ─────────────────────────
export const PARTS: PartDef[] = [
  // Common — 2 traits
  { id: 'turbo', name: 'Junkyard Turbo', category: 'Engine', rarity: 'common', cost: 4, traits: [st('power', 12), st('top', 8)] },
  { id: 'slicks', name: 'Sticky Slicks', category: 'Tires', rarity: 'common', cost: 4, traits: [st('handling', 12), mu(0.4, { weather: ['dry'] })] },
  { id: 'paper', name: 'Paper-Thin Chassis', category: 'Chassis', rarity: 'common', cost: 4, traits: [st('accel', 14), mu(0.5, { lap: 'first' })] },
  { id: 'anchor', name: 'Anchor Brakes', category: 'Brakes', rarity: 'common', cost: 4, traits: [st('braking', 14), st('handling', 6)] },
  { id: 'cage', name: 'Roll Cage', category: 'Chassis', rarity: 'common', cost: 4, traits: [st('reliability', 20), st('braking', 6)] },
  { id: 'wets', name: 'Rain Tires', category: 'Tires', rarity: 'common', cost: 4, traits: [st('handling', 8), mu(1, { weather: ['rain'] })] },
  { id: 'wing', name: 'Barn-Door Wing', category: 'Aero', rarity: 'common', cost: 4, traits: [st('handling', 14), mu(0.6, { bay: 'last' })] },
  { id: 'pipe', name: 'Straight Pipe', category: 'Engine', rarity: 'common', cost: 3, traits: [st('power', 10), mu(0.2, undefined, 'engine')] },
  { id: 'duct', name: 'Slipstream Duct', category: 'Aero', rarity: 'common', cost: 4, traits: [st('top', 10), mu(0.5, { pos: 'chase' })] },
  { id: 'tape', name: 'Duct Tape', category: 'Chassis', rarity: 'common', cost: 2, traits: [st('reliability', 12), mu(0.6, { state: 'damaged' })] },
  { id: 'splitter', name: 'Front Splitter', category: 'Aero', rarity: 'common', cost: 4, traits: [st('braking', 10), mu(0.6, { bay: 'first' })] },
  { id: 'exhaust', name: 'Tuned Exhaust', category: 'Engine', rarity: 'common', cost: 4, traits: [st('power', 8), mu(0.6, { after: 'Engine' })] },
  // Uncommon — 3 traits
  { id: 'shaft', name: 'Carbon Driveshaft', category: 'Chassis', rarity: 'uncommon', cost: 7, traits: [st('accel', 12), st('reliability', 8), xm(1.3, { after: 'Engine' })] },
  { id: 'diff', name: 'Limited-Slip Diff', category: 'Chassis', rarity: 'uncommon', cost: 7, traits: [st('handling', 10), st('accel', 8), xm(1.25, { bay: 'last' })] },
  { id: 'liqui', name: 'Liquimetal Cooling', category: 'Engine', rarity: 'uncommon', cost: 7, traits: [amp(2), mu(0.8, { weather: ['hot'] }), mu(0.4, { lap: 'late' })] },
  { id: 'magbrake', name: 'Magnetic Brakes', category: 'Brakes', rarity: 'uncommon', cost: 7, traits: [st('braking', 18), st('handling', 8), mu(0.6, { lap: 'final' })] },
  { id: 'twin', name: 'Twin-Scroll Turbo', category: 'Engine', rarity: 'uncommon', cost: 7, traits: [st('power', 18), st('accel', 10), mu(0.2, undefined, 'before')] },
  { id: 'floor', name: 'Ground-Effect Floor', category: 'Aero', rarity: 'uncommon', cost: 7, traits: [st('handling', 16), st('top', 10), mu(0.6, { pos: 'lead' })] },
  { id: 'nut', name: 'Lucky Wheel Nut', category: 'Electronics', rarity: 'uncommon', cost: 6, traits: [st('reliability', 8), cash(2), mu(0.1, undefined, 'money5', 1)] },
  { id: 'nitro', name: 'Nitrous Bottle', category: 'Engine', rarity: 'uncommon', cost: 6, traits: [st('accel', 10), mu(1, { lap: 'first' }), mu(1, { lap: 'final' })] },
  { id: 'magnet', name: 'Scrap Magnet', category: 'Chassis', rarity: 'uncommon', cost: 6, traits: [st('reliability', 15), mu(0.5, undefined, 'defect'), cash(1, 'defect')] },
  // Rare — 4 traits
  { id: 'rocket', name: 'Rocket Booster', category: 'Engine', rarity: 'rare', cost: 11, traits: [st('top', 25), st('power', 15), mu(0.75, { weather: ['dry'] }), xm(1.25, { lap: 'final' })] },
  { id: 'active', name: 'Active Suspension', category: 'Chassis', rarity: 'rare', cost: 11, traits: [st('handling', 20), st('braking', 15), st('reliability', 15), { effect: { kind: 'weatherproof' } }] },
  { id: 'tesla', name: 'Tesla Coil', category: 'Electronics', rarity: 'rare', cost: 11, traits: [st('power', 15), st('accel', 15), mu(2, { weather: ['storm'] }), mu(0.3, undefined, 'after')] },
  // Legendary — 5 traits
  { id: 'impossible', name: 'Impossible Engine', category: 'Engine', rarity: 'legendary', cost: 18, traits: [st('power', 40), st('top', 30), st('accel', 20), mu(0.5, undefined, 'engine'), xm(1.5)] },
  { id: 'quantum', name: 'Quantum Gearbox', category: 'Electronics', rarity: 'legendary', cost: 18, traits: [st('accel', 25), st('top', 25), mu(1, { lap: 'odd' }), cash(3), xm(2, { lap: 'final' })] },
  // Hidden technology
  { id: 'glass', name: 'Glass Cannon', category: 'Engine', rarity: 'rare', cost: 10, locked: 'Cross the line in pieces.', traits: [st('power', 35), st('top', 20), mu(0.5, { lap: 'first' }), xm(1.5, { state: 'healthy' })] },
  { id: 'hive', name: 'Hive Engine', category: 'Engine', rarity: 'rare', cost: 10, locked: 'Good things come in threes.', traits: [st('power', 12), st('accel', 10), st('top', 10), mu(0.4, undefined, 'dupe')] },
  { id: 'piggy', name: 'Golden Piggy', category: 'Electronics', rarity: 'uncommon', cost: 7, locked: 'Sit on a small fortune.', traits: [st('reliability', 10), cash(3), mu(0.15, undefined, 'money5', 1.5)] },
  { id: 'chaser', name: 'Storm Chaser', category: 'Aero', rarity: 'rare', cost: 10, locked: 'Top a session while the sky is angry.', traits: [st('handling', 15), st('top', 15), mu(1, { weather: ['rain'] }), mu(2, { weather: ['storm'] })] },
]
export const PART: Record<string, PartDef> = Object.fromEntries(PARTS.map((p) => [p.id, p]))

// ───────────────────────── Defects ─────────────────────────
export const DEFECTS: DefectDef[] = [
  { id: 'thermal', name: 'Thermal Instability', trait: mu(-0.6, { weather: ['cold'] }), counter: 'Avoid the cold, or hire a Meteorologist.' },
  { id: 'overheat', name: 'Overheating', trait: mu(-0.5, { lap: 'late' }), counter: 'Cooling parts. Short races.' },
  { id: 'hungry', name: 'Power Hungry', trait: wear(8), counter: 'Stack Reliability, or bring a Mechanic.' },
  { id: 'loose', name: 'Loose Fit', trait: st('handling', -10), counter: 'Irrelevant on power tracks.' },
  { id: 'heavy', name: 'Overweight', trait: st('accel', -10), counter: 'Irrelevant on flowing tracks.' },
  { id: 'draggy', name: 'Draggy', trait: st('top', -10), counter: 'Irrelevant on twisty tracks.' },
  { id: 'hydro', name: 'Hydrophobic', trait: mu(-0.6, { weather: ['rain'] }), counter: 'Wet Setup. Rain Tires.' },
  { id: 'fragile', name: 'Fragile', trait: mu(-0.8, { state: 'damaged' }), counter: 'Stay above 50% condition.' },
  { id: 'shy', name: 'Stage Fright', trait: mu(-0.5, { pos: 'lead' }), counter: 'Win from behind.' },
  { id: 'pricey', name: 'Expensive Taste', trait: cash(-1), counter: 'Sell it, or just pay up.' },
]
export const DEFECT: Record<string, DefectDef> = Object.fromEntries(DEFECTS.map((d) => [d.id, d]))

// ───────────────────────── Crew ─────────────────────────
export const CREWS: CrewDef[] = [
  { id: 'engineer', name: 'Test Engineer', role: 'Reveals', cost: 6, salary: 1, hue: '#73eff7', text: 'Reveals every trait and defect on parts you own — and on parts in the shop.' },
  { id: 'meteo', name: 'Meteorologist', role: 'Weather', cost: 7, salary: 2, hue: '#41a6f6', text: '+0.75 Boost on every non-Dry lap. Your car ignores weather penalties.' },
  { id: 'fabricator', name: 'Fabricator', role: 'Slots', cost: 8, salary: 2, hue: '#ef7d57', text: '+2 part slots.' },
  { id: 'strategist', name: 'Strategy Specialist', role: 'Commands', cost: 6, salary: 1, hue: '#a7f070', text: '+1 command slot. Command multipliers are 50% stronger.' },
  { id: 'mechanic', name: 'Pit Mechanic', role: 'Repairs', cost: 5, salary: 1, hue: '#ffcd75', text: 'Restores 15 condition after every lap.' },
  { id: 'spotter', name: 'Spotter', role: 'Chase', cost: 5, salary: 1, hue: '#b13e53', text: '+0.5 Boost while you are not leading.' },
  { id: 'accountant', name: 'Accountant', role: 'Money', cost: 5, salary: 1, hue: '#38b764', text: '+$2 every session. Interest cap raised to $10.' },
]
export const CREW: Record<string, CrewDef> = Object.fromEntries(CREWS.map((c) => [c.id, c]))

// ───────────────────────── Commands ─────────────────────────
export const COMMANDS: CommandDef[] = [
  { id: 'push', name: 'Push', cost: 2, factor: 1.25, wear: 8, color: '#41a6f6', text: '×1.25 Boost this lap. +8 wear.' },
  { id: 'defend', name: 'Defend', cost: 2, factor: 1, wear: 0, color: '#94b0c2', text: 'Nobody behind you can pass you this lap.' },
  { id: 'slip', name: 'Slipstream', cost: 2, factor: 1.4, wear: 0, color: '#73eff7', text: '×1.4 Boost this lap — only while not leading.' },
  { id: 'wet', name: 'Wet Setup', cost: 2, factor: 1.5, wear: 0, color: '#3b5dc9', text: '×1.5 Boost on a non-Dry lap. Ignore weather penalties this lap.' },
  { id: 'repair', name: 'Repair', cost: 3, factor: 0.75, wear: 0, color: '#38b764', text: '+50 condition, then ×0.75 Boost this lap.' },
  { id: 'overboost', name: 'Overboost', cost: 3, factor: 1.5, wear: 25, color: '#ef7d57', text: '×1.5 Boost this lap. +25 wear.' },
  { id: 'fullsend', name: 'Full Send', cost: 4, factor: 2.5, wear: 60, color: '#b13e53', text: '×2.5 Boost this lap. +60 wear.' },
]
export const COMMAND: Record<string, CommandDef> = Object.fromEntries(COMMANDS.map((c) => [c.id, c]))

// ───────────────────────── Tracks ─────────────────────────
export const TRACKS: TrackDef[] = [
  {
    id: 'rettifilo', name: 'Rettifilo Royale', note: 'Flat out. Then more flat out.', laps: 3,
    weights: { power: 1.5, accel: 0.5, top: 2, handling: 0.5, braking: 0.5 }, weather: ['hot', 'wind', 'wind'],
    path: [[30, 34], [150, 24], [290, 34], [302, 66], [286, 102], [204, 106], [172, 84], [140, 106], [40, 102], [18, 66]],
  },
  {
    id: 'tornante', name: 'Monte Tornante', note: 'A hairpin, then nine more.', laps: 5,
    weights: { power: 0.5, accel: 1.5, top: 0.25, handling: 1.75, braking: 1 }, weather: ['rain', 'cold', 'rain'],
    path: [[28, 30], [88, 20], [122, 52], [160, 22], [212, 30], [232, 62], [290, 50], [302, 96], [240, 110], [200, 84], [150, 110], [92, 94], [58, 112], [20, 84]],
  },
  {
    id: 'nebelring', name: 'Nebelring', note: 'A bit of everything, in fog.', laps: 4,
    weights: { power: 1, accel: 1, top: 1, handling: 1, braking: 1 }, weather: ['cold', 'rain', 'wind', 'hot'],
    path: [[40, 26], [140, 36], [200, 18], [282, 30], [302, 70], [252, 80], [272, 110], [160, 108], [120, 80], [70, 110], [20, 80]],
  },
  {
    id: 'dune', name: 'Dune Oval', note: 'Four left turns and a sandstorm.', laps: 4,
    weights: { power: 1.25, accel: 0.75, top: 1.75, handling: 0.75, braking: 0.5 }, weather: ['hot', 'hot', 'wind', 'storm'],
    path: [[60, 24], [260, 24], [302, 66], [260, 108], [60, 108], [18, 66]],
  },
  {
    id: 'voltage', name: 'Voltage Bay', note: 'Stop. Go. Get struck by lightning.', laps: 4,
    weights: { power: 1, accel: 1.5, top: 0.5, handling: 0.5, braking: 1.5 }, weather: ['storm', 'storm', 'rain'],
    path: [[28, 24], [118, 24], [126, 60], [198, 60], [206, 24], [292, 24], [298, 106], [212, 106], [160, 86], [108, 106], [28, 106]],
  },
]
export const TRACK: Record<string, TrackDef> = Object.fromEntries(TRACKS.map((t) => [t.id, t]))

// ───────────────────────── Drivers ─────────────────────────
export const PLAYER_ID = 'you'
export const PLAYER: DriverDef = {
  id: PLAYER_ID, name: 'You', code: 'YOU', color: '#f4f4f4',
  profile: { power: 30, accel: 30, top: 30, handling: 30, braking: 30 }, strength: 1,
}
export const RIVALS: DriverDef[] = [
  { id: 'krank', name: 'Otto Krank', code: 'KRA', color: '#94b0c2', strength: 0.9, profile: { power: 30, accel: 30, top: 30, handling: 30, braking: 30 } },
  { id: 'flux', name: 'Mina Flux', code: 'FLX', color: '#a7f070', strength: 0.95, profile: { power: 24, accel: 36, top: 22, handling: 38, braking: 30 } },
  { id: 'okoye', name: 'Dash Okoye', code: 'OKO', color: '#ffcd75', strength: 1.0, profile: { power: 36, accel: 26, top: 40, handling: 24, braking: 24 } },
  { id: 'vandal', name: 'Ilse Vandal', code: 'VAN', color: '#ef7d57', strength: 1.04, profile: { power: 28, accel: 34, top: 26, handling: 30, braking: 36 } },
  { id: 'torque', name: 'Bruno Torque', code: 'TOR', color: '#b13e53', strength: 1.08, profile: { power: 40, accel: 30, top: 34, handling: 22, braking: 24 } },
  { id: 'tanaka', name: 'Suki Tanaka', code: 'TAN', color: '#73eff7', strength: 1.12, profile: { power: 26, accel: 32, top: 28, handling: 40, braking: 28 } },
  { id: 'blitz', name: 'Vera Blitz', code: 'BLZ', color: '#c58aff', strength: 1.16, profile: { power: 32, accel: 32, top: 32, handling: 32, braking: 32 } },
]
export const DRIVER: Record<string, DriverDef> = Object.fromEntries([PLAYER, ...RIVALS].map((d) => [d.id, d]))

export const CATEGORY_COLOR: Record<Category, string> = {
  Engine: '#b13e53', Aero: '#41a6f6', Tires: '#566c86', Chassis: '#ef7d57', Brakes: '#8a4fa8', Electronics: '#38b764',
}
export const RARITY_COLOR: Record<Rarity, string> = {
  common: '#94b0c2', uncommon: '#a7f070', rare: '#ef7d57', legendary: '#ffcd75',
}

export const QUALI_PRIZE = [5, 4, 3, 3, 2, 2, 1, 1]
export const RACE_PRIZE = [12, 10, 8, 7, 6, 5, 4, 3]
export const WEEKENDS = 7
export const QUALI_LAPS = 2
