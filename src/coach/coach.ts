// The crew chief's radio: one short line the first time each thing happens in a career.
import { grain } from '@grainular/grains'
import coach from '../content/coach.json'
import { K } from '../game/career/profile'
import { sfx } from '../fx/sfx'
import { settings } from '../settings'

export type CoachLine = {
  text: string
  /** Corner of the screen the radio card sits in. */
  at: 'bl' | 'br'
  /** Selectors of what the line is about; each gets a ring. */
  ring?: string[]
  /** Show a hand dragging from the first ring to the second. */
  hand?: boolean
  /** Seconds before the line goes away on its own. */
  secs?: number
}
export const COACH = coach as { name: string; role: string; lines: Record<string, CoachLine> }

/** The line on the radio right now. */
export const coachLine = grain<string | null>(null)

let timer = 0
/** Say a line, unless this career has heard it or hints are off. */
export const say = (id: string) => {
  const line = COACH.lines[id]
  if (!line || !settings().hints || K.heard(id)) return
  K.hear(id)
  clearTimeout(timer)
  coachLine.set(id)
  sfx.radio()
  if (line.secs) timer = window.setTimeout(() => hush(id), line.secs * 1000)
}

/** Take a line off the radio; with no id, whatever is on. */
export const hush = (id?: string) => {
  if (id && coachLine() !== id) return
  clearTimeout(timer)
  coachLine.set(null)
}
