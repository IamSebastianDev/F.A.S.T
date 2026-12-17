// Career knowledge: discovered part traits and unlocked technology. Lives inside a save slot.
export type Profile = { traits: string[]; unlocked: string[]; seen: string[]; /** Crew chief lines already heard. */ heard: string[]; best: number; seasons: number; titles: number; /** Most legends beaten in one run. */ legends: number }

export const blankProfile = (): Profile => ({ traits: [], unlocked: [], seen: [], heard: [], best: 0, seasons: 0, titles: 0, legends: 0 })

let store = blankProfile()

let changed = () => {}

const add = (list: string[], v: string) => { if (list.includes(v)) return false; list.push(v); changed(); return true }

export const K = {
  /** Point the game at a career. `onChange` is called after every write. */
  use: (profile: Profile, onChange: () => void = () => {}) => { store = profile; changed = onChange },
  profile: () => store,
  knows: (partId: string, trait: number) => store.traits.includes(`${partId}:${trait}`),
  learn: (partId: string, trait: number) => add(store.traits, `${partId}:${trait}`),
  isUnlocked: (partId: string) => store.unlocked.includes(partId),
  unlock: (partId: string) => add(store.unlocked, partId),
  hasSeen: (partId: string) => store.seen.includes(partId),
  see: (partId: string) => add(store.seen, partId),
  heard: (line: string) => store.heard.includes(line),
  hear: (line: string) => add(store.heard, line),
  best: () => store.best,
  setBest: (n: number) => { if (n > store.best) { store.best = n; changed() } },
  addSeason: () => { store.seasons++; changed() },
  addTitle: () => { store.titles++; changed() },
  beatLegends: (n: number) => { if (n > store.legends) { store.legends = n; changed() } },
}
