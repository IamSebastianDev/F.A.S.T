import { K } from '../game/career/k'
import { finishSession } from '../game/season/finish-session'
import { type SessionResult } from '../game/season/session-result'
import { noteSession } from './note-session'
import { run } from './run'

/** A session is over: book its result, and see what it earned. */
export const finishRun = (result: SessionResult) => {
  // Recorded first, so the season's end already counts this session.
  const before = run()
  if (before) noteSession(before, result)
  const r = run()
  if (!r) return
  const settled = finishSession(r, result, K.profile())
  // Quietly, so the run's autosave writes the profile and the run in one go.
  K.replace(settled.profile, true)
  run.set(settled.run)
}
