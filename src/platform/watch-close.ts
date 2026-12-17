import { getCurrentWindow } from '@tauri-apps/api/window'
import { DESKTOP } from './desktop'
import { flushStore } from './flush-store'

/**
 * Closing the window any way (its close button, Cmd+Q, Alt+F4) waits for the last saves to reach their files.
 * Call once.
 */
export const watchClose = () => {
  if (!DESKTOP) return
  const win = getCurrentWindow()
  void win.onCloseRequested(async (e) => {
    e.preventDefault()
    await flushStore()
    await win.destroy()
  })
}
