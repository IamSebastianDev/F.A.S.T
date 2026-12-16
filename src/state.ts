import { grain } from '@grainular/grains'
import { PART, type Weather } from './game/data'
import { type PartInstance } from './game/engine'
import { checkUnlocks, type Run } from './game/run'
import { sfx } from './fx/sfx'

/** The current season; null on the title screen. */
export const run = grain<Run | null>(null)
export const archiveOpen = grain(false)
export const muted = grain(sfx.isMuted())
export const toasts = grain<{ id: number; text: string }[]>([])

/** What the inspector panel is describing. */
export type Subject =
  | { kind: 'part'; part: PartInstance; owned: boolean; shopIdx?: number }
  | { kind: 'crew'; id: string; owned: boolean }
  | { kind: 'cmd'; id: string; owned: boolean; idx: number }
  | { kind: 'weather'; weather: Weather }
export const hovered = grain<Subject | null>(null)
export const selected = grain<Subject | null>(null)

export const subjectKey = (s: Subject | null): string =>
  !s ? '' : s.kind === 'part' ? `p:${s.part.uid}` : s.kind === 'crew' ? `c:${s.id}:${s.owned}` : s.kind === 'cmd' ? `m:${s.idx}:${s.owned}` : `w:${s.weather}`

export function toast(text: string) {
  const id = Date.now() + Math.random()
  toasts.update((t) => [...t, { id, text }])
  setTimeout(() => toasts.update((t) => t.filter((x) => x.id !== id)), 3600)
}

let stageEl: HTMLElement | null = null
export const setStage = (el: HTMLElement) => { stageEl = el }
export function shake(hard = false) {
  if (!stageEl) return
  stageEl.classList.remove('shake', 'shake-hard')
  void stageEl.offsetWidth
  stageEl.classList.add(hard ? 'shake-hard' : 'shake')
}

/** Apply a run transition. Returns false (with a buzz) when the move is not allowed. */
export function act(fn: (r: Run) => Run | null, sound?: () => void): boolean {
  const cur = run()
  if (!cur) return false
  const next = fn(cur)
  if (!next) { sfx.error(); shake(); return false }
  sound?.()
  for (const id of checkUnlocks(next)) { toast(`New technology unlocked: ${PART[id].name}`); sfx.discover() }
  run.set(next)
  return true
}
