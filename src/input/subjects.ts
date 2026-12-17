import { type Subject } from '../state/subject'

/** What each tile stands for, so button presses can act on the focused one. */
export const subjects = new WeakMap<Element, Subject>()
