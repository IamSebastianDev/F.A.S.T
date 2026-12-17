import { DESKTOP } from '../platform/desktop'
import { toggleBrowserFullscreen } from '../platform/toggle-browser-fullscreen'
import { setSetting } from '../set-setting'
import { settings } from '../settings'

/** Fullscreen on or off: the desktop window's own setting, or the browser's fullscreen. */
export const toggleFullscreen = () => {
  if (!DESKTOP) return toggleBrowserFullscreen()
  setSetting('display', settings().display === 'fullscreen' ? 'windowed' : 'fullscreen')
}
