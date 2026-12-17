import { K } from '../game/career/k'
import { settings } from '../settings'
import { coachLine } from './coach-line'
import { COACH } from './coach'
import { queue } from './queue'

/** Whether a coach.json line should still be said: hints are on, it is unheard, and it is not on or waiting. */
export const fresh = (id: string) => !!COACH.lines[id] && settings().hints && !K.heard(id) && coachLine() !== id && !queue.lines.includes(id)
