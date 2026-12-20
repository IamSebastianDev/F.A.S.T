import { type Subject } from '../state/subject'
import { type Action } from './action'

/** What a screen does with an action. Return 'follow' to keep the cursor on the same item after it moves. */
export type OnAction = (action: Action, subject: Subject | null) => boolean | 'follow'
