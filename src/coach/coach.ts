// The crew chief's radio. Each line is said once per career, in order, as a modal dialog that stays until OK.
// A line that asks for something is dropped if the player has already done it.
import { grain } from '@grainular/grains'
import coach from '../content/coach.json'
import { K } from '../game/career/profile'
import { sfx } from '../fx/sfx'
import { settings } from '../settings'

export type CoachLine = {
  text: string
  /** What the radio card is placed against, as a selector. Defaults to the screen. */
  anchor?: string
  /** How it lines up inside that, as CSS `place-self`. Defaults to bottom left. */
  place?: string
  /** Selectors of what the line is about; each gets a ring. */
  ring?: string[]
  /** Show a hand dragging from the first ring to the second. */
  hand?: boolean
  /** The line that follows once this one is answered. */
  then?: string
  /** Someone other than Gus on the radio: a legend, in their colour. */
  from?: { name: string; role: string; color: string }
}
export const COACH = coach as { name: string; role: string; lines: Record<string, CoachLine> }

/** Lines made up as the game goes, such as a legend's: said every time, hints on or off. */
const spoken: Record<string, CoachLine> = {}

/** A line by id, from coach.json or made up during play. */
export const lineOf = (id: string): CoachLine | undefined => COACH.lines[id] ?? spoken[id]

/** The line on the radio right now. */
export const coachLine = grain<string | null>(null)

/** Gus is on the radio, so game keys should leave the screen alone. */
export const coachWaiting = () => !!coachLine()

/** Lines waiting their turn. */
let queue: string[] = []

const show = (id: string | undefined) => {
  coachLine.set(id ?? null)
  if (!id) return
  if (COACH.lines[id]) K.hear(id)
  sfx.radio()
}

const fresh = (id: string) => !!COACH.lines[id] && settings().hints && !K.heard(id) && coachLine() !== id && !queue.includes(id)

/** Put a line on the radio that is not in coach.json; it waits its turn like any other. */
export const sayLine = (id: string, line: CoachLine) => {
  spoken[id] = line
  if (coachLine() === id || queue.includes(id)) return
  if (coachLine()) return void queue.push(id)
  show(id)
}

/** Say a line, unless this career has heard it, it is already waiting, or hints are off. */
export const say = (id: string) => {
  if (!fresh(id)) return
  if (coachLine()) return void queue.push(id)
  show(id)
}

/** Say a line straight away: whatever was on the radio or waiting no longer applies. */
export const interrupt = (id: string) => {
  if (!COACH.lines[id] || !settings().hints || K.heard(id)) return
  queue = []
  show(id)
}

/** The current line is answered: on to the line it leads to, or the next one waiting. */
const answer = () => {
  const next = lineOf(coachLine() ?? '')?.then
  if (next && fresh(next)) queue.unshift(next)
  show(queue.shift())
}

/** The player clicked OK, or pressed Back. */
export const acknowledge = () => {
  if (coachLine()) answer()
}

/** The player did what `id` asked for. */
export const did = (id: string) => {
  // Doing it first counts as having been told.
  if (settings().hints) K.hear(id)
  queue = queue.filter((q) => q !== id)
  if (coachLine() === id) answer()
}

/** A new screen: anything unsaid is dropped. It is not marked as heard, so it comes back when it applies again. */
export const hush = () => {
  queue = []
  coachLine.set(null)
}
