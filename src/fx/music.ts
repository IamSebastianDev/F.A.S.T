// Background music. Each track in content/music.json plays in certain scenes (menu, garage, race);
// when the scene changes to one with a different track, the music crossfades to it.
// It starts straight away where allowed (the desktop app), otherwise on the first click, key or controller button.
import { type Scene } from './scene'
import { type Track } from './track'

/** What the music player is doing: the element, the track on it, where the player is, and the volume it eases to. */
export const music: {
  audio: HTMLAudioElement | null
  current: Track | null
  scene: Scene
  level: number
  unlocked: boolean
  fade: number
} = { audio: null, current: null, scene: 'menu', level: 0.6, unlocked: false, fade: 0 }
