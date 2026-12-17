// The crew chief's radio. Each line is said once per career, in order, as a modal dialog that stays until OK.
// A line that asks for something is dropped if the player has already done it.
import coach from '../content/coach.json'
import { type CoachLine } from './coach-line-type'

export const COACH = coach as { name: string; role: string; lines: Record<string, CoachLine> }
