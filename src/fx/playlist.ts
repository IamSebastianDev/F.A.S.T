import tracks from '../content/music.json'
import { type Track } from './track'

/** Every track, in the order music.json lists them. */
export const playlist = tracks as Track[]
