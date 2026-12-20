import { type Action } from './action'

/** Everything that has a controller button of its own. */
export type Control = Action | 'back' | 'menu'
