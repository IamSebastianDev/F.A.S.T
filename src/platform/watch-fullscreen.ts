import { getCurrentWindow } from '@tauri-apps/api/window'
import { DESKTOP } from './desktop'
import { type DisplayMode } from './display-mode'
import { display } from './display'

/** How long the window's fullscreen animation is given to finish before its mode is read. */
const SETTLE_MS = 800

/**
 * Calls `changed` with the window's mode whenever it enters or leaves fullscreen by other means than the
 * settings, such as the green window button, so the setting can follow.
 */
export const watchFullscreen = (changed: (mode: DisplayMode) => void) => {
  if (!DESKTOP) return
  const win = getCurrentWindow()
  let timer = 0
  window.addEventListener('resize', () => {
    clearTimeout(timer)
    // Wait for the window's animation to finish, and leave changes the settings made alone.
    timer = window.setTimeout(() => {
      if (display.applying || performance.now() - display.lastApplied < SETTLE_MS) return
      void win.isFullscreen().then((on) => changed(on ? 'fullscreen' : 'windowed'))
    }, SETTLE_MS)
  })
}
