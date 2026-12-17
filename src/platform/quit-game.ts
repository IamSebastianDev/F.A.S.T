// Leaving the game. Only the desktop app can close itself; a browser tab is closed by the player.
import { getCurrentWindow } from '@tauri-apps/api/window'
import { DESKTOP } from './desktop'

/** Close the game window, which ends the app. The close waits for the last saves to land (see watchClose). */
export const quitGame = () => {
  if (!DESKTOP) return
  void getCurrentWindow().close()
}
