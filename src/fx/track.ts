import { type Scene } from './scene'

/** A piece of music and the scenes it plays in. */
export type Track = { id: string; title: string; file: string; scenes: Scene[] }
