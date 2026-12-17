import { follow } from './follow'
import { music } from './music'
import { type Scene } from './scene'

/** Tell the music where the player is. */
export const setMusicScene = (next: Scene) => {
  music.scene = next
  follow()
}
