import { SESSIONS } from '../game/sessions'
import { stepLabel } from '../game/season/step-label'
import { type Run } from '../game/season/run'

/** Where a season in progress stands. */
export const seasonText = (run: Run) =>
  run.stage === 'champion' ? `Champion · the legends await · $${run.money}` : `${stepLabel(run)} · ${SESSIONS[run.sessionIdx]} · $${run.money}`
