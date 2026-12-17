import { type Subject } from '../state/subject'
import { type PadBtn } from './pad-btn'

/** Return 'follow' to keep the cursor on the same item after it moves. */
export type PadHandler = (btn: PadBtn, subject: Subject | null) => boolean | 'follow'
