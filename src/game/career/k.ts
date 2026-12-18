import { type CarLook } from '../defs/car-look'
import { blankProfile } from './blank-profile'
import { type Profile } from './profile'

let store = blankProfile()

let changed = () => {}

const add = (list: string[], v: string) => { if (list.includes(v)) return false; list.push(v); changed(); return true }

export const K = {
  /** Point the game at a career. `onChange` is called after every write. */
  use: (profile: Profile, onChange: () => void = () => {}) => { store = profile; changed = onChange },
  profile: () => store,
  /** Store a profile worked out by game logic. Quiet: the caller saves it together with the run. */
  replace: (profile: Profile, quiet = false) => { store = profile; if (!quiet) changed() },
  knows: (partId: string, trait: number) => store.traits.includes(`${partId}:${trait}`),
  learn: (partId: string, trait: number) => add(store.traits, `${partId}:${trait}`),
  isUnlocked: (partId: string) => store.unlocked.includes(partId),
  unlock: (partId: string) => add(store.unlocked, partId),
  hasSeen: (partId: string) => store.seen.includes(partId),
  see: (partId: string) => add(store.seen, partId),
  heard: (line: string) => store.heard.includes(line),
  hear: (line: string) => add(store.heard, line),
  /** Let Gus explain everything again. */
  forgetLines: () => { store.heard = []; changed() },
  best: () => store.best,
  setBest: (n: number) => { if (n > store.best) { store.best = n; changed() } },
  addSeason: () => { store.seasons++; changed() },
  setCar: (car: CarLook) => { store.car = car; changed() },
  addTitle: () => { store.titles++; changed() },
  beatLegends: (n: number) => { if (n > store.legends) { store.legends = n; changed() } },
}
