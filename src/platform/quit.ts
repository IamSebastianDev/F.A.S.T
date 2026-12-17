// Leaving the game. Only the desktop app can close itself; a browser tab is closed by the player.
import { getCurrentWindow } from '@tauri-apps/api/window'
import { DESKTOP } from './display'

/** Whether there is a QUIT button to offer. */
export const CAN_QUIT = DESKTOP

/** Close the game window, which ends the app. Everything is already saved. */
export const quitGame = () => {
  if (!DESKTOP) return
  void getCurrentWindow().close()
}
