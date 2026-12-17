import { currentMonitor } from '@tauri-apps/api/window'
import { DESKTOP } from './desktop'
import { type Screen } from './screen'

/** The screen the window is on, or null outside the desktop app. */
export const screenInfo = async (): Promise<Screen | null> => {
  if (!DESKTOP) return null
  const monitor = await currentMonitor()
  if (!monitor) return null
  return { width: monitor.size.width, height: monitor.size.height, ratio: monitor.scaleFactor }
}
