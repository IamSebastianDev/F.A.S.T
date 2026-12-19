// Careers are the three save slots. The open one is written back whenever its profile or season changes.
import { grain } from '@grainular/grains'
import { type Save } from '../game/career/save'
import { advance } from '../game/season/advance'
import { inLadder } from '../game/season/in-ladder'
import { type Run } from '../game/season/run'
import { run } from './run'
import { persist } from './persist'
import { slot } from './slot'
import { stored } from './stored'

/** The active career as last written. */
export const career = grain<Save | null>(null)

// Autosave: the overview, the garage and the choice of a perk are saved as they change; a finished session saves the overview that follows it.
// A fresh champion is saved too, so the legends can still be taken on after quitting.
// A session in progress is never saved, so quitting mid-session returns to the garage before it.
const SAVED_AS_IS = ['shop', 'overview', 'perks', 'champion']
/** Results that lead somewhere the run can be picked up again. */
const resumes = (r: Run) => r.stage === 'results' && (r.summary?.outcome === 'continue' || (r.summary?.outcome === 'champion' && !inLadder(r)))
run.subscribe((r) => {
  if (slot() == null || !r || r.stage === 'session') return
  const resumable = SAVED_AS_IS.includes(r.stage) ? r : resumes(r) ? advance(r) : null
  stored.run = resumable
  persist()
})
