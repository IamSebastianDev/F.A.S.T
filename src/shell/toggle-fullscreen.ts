import { DESKTOP, toggleBrowserFullscreen } from '../platform/display'
import { setSetting, settings } from '../settings'

/** Fullscreen on or off: the desktop window's own setting, or the browser's fullscreen. */
export const toggleFullscreen = () => {
  if (!DESKTOP) return toggleBrowserFullscreen()
  setSetting('display', settings().display === 'fullscreen' ? 'windowed' : 'fullscreen')
}
