// Permanent account knowledge: discovered part traits and unlocked technology.
const KEY = 'fast.knowledge.v1'
interface Store { traits: string[]; unlocked: string[]; seen: string[]; best: number }

function load(): Store {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) return { traits: [], unlocked: [], seen: [], best: 0, ...JSON.parse(raw) }
  } catch { /* fresh profile */ }
  return { traits: [], unlocked: [], seen: [], best: 0 }
}
const store = load()
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(store)) } catch { /* private mode */ } }
const add = (list: string[], v: string) => { if (list.includes(v)) return false; list.push(v); save(); return true }

export const K = {
  knows: (partId: string, trait: number) => store.traits.includes(`${partId}:${trait}`),
  learn: (partId: string, trait: number) => add(store.traits, `${partId}:${trait}`),
  isUnlocked: (partId: string) => store.unlocked.includes(partId),
  unlock: (partId: string) => add(store.unlocked, partId),
  hasSeen: (partId: string) => store.seen.includes(partId),
  see: (partId: string) => add(store.seen, partId),
  best: () => store.best,
  setBest: (n: number) => { if (n > store.best) { store.best = n; save() } },
  reset: () => { store.traits = []; store.unlocked = []; store.seen = []; store.best = 0; save() },
}
