import { type Hint } from './hint'
import { type OnAction } from './on-action-type'

/** A screen's or a dialog's actions, the element they belong to, and the hints that describe them. */
export type ActionLayer = { el: Element; fn: OnAction; hints: Hint[] }
