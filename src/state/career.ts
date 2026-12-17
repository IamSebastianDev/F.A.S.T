// Careers are the three save slots. The open one is written back whenever its profile or season changes.
import { grain } from '@grainular/grains'
import { K, blankProfile } from '../game/career/profile'
import { eraseSave, migrateLegacy, readAll, readSave, writeSave, type Save } from '../game/career/save'
import { advance } from '../game/season/advance'
import { newRun, type Run } from '../game/season/run'
import { run } from './run'

migrateLegacy()

/** What is on disk, for the save select screen. */
export const saves = grain<(Save | null)[]>(readAll())
/** Active slot index; null on the title screen. */
export const slot = grain<number | null>(null)
/** The active career as last written. */
export const career = grain<Save | null>(null)

let storedRun: Run | null = null

const persist = () => {
  const i = slot()
  if (i == null) return
  const s: Save = { v: 1, profile: K.profile(), run: storedRun, updated: Date.now() }
  writeSave(i, s)
  career.set(s)
  saves.update((all) => all.map((x, k) => (k === i ? s : x)))
}

export const openSlot = (i: number) => {
  const s = readSave(i) ?? { v: 1 as const, profile: blankProfile(), run: null, updated: Date.now() }
  storedRun = s.run
  slot.set(i)
  K.use(s.profile, persist)
  career.set(s)
  run.set(null)
}

export const closeSlot = () => {
  run.set(null)
  slot.set(null)
  career.set(null)
  K.use(blankProfile())
}

export const deleteSlot = (i: number) => {
  eraseSave(i)
  saves.update((all) => all.map((x, k) => (k === i ? null : x)))
}

export const startSeason = () => {
  K.addSeason()
  run.set(newRun())
}

export const continueSeason = () => {
  if (storedRun) run.set(storedRun)
}

/** Leave the season where it was last saved and go back to HQ. */
export const quitToHq = () => run.set(null)

export const abandonSeason = () => {
  storedRun = null
  persist()
  run.set(null)
}

// Autosave: the overview and the garage are saved as they change; a finished session saves the overview that follows it.
// A session in progress is never saved, so quitting mid-session returns to the garage before it.
const SAVED_AS_IS = ['shop', 'overview']
run.subscribe((r) => {
  if (slot() == null || !r || r.stage === 'session') return
  const resumable = SAVED_AS_IS.includes(r.stage) ? r : r.stage === 'results' && r.summary?.outcome === 'continue' ? advance(r) : null
  storedRun = resumable
  persist()
})
