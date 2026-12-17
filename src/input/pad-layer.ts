import { type Hint } from './hint'
import { type PadHandler } from './pad-handler-type'

/** A screen's or a dialog's face-button actions, the element they belong to, and the hints that describe them. */
export type PadLayer = { el: Element; fn: PadHandler; hints: Hint[] }
