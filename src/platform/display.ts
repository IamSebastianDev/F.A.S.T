// The game window. In the desktop app it is a real window that can be resized and made fullscreen;
// in a browser only fullscreen is possible, and only straight after a click.
import { isTauri } from '@tauri-apps/api/core'
import { LogicalSize, currentMonitor, getCurrentWindow } from '@tauri-apps/api/window'
import { MIN_RESOLUTION_SCALE, RESOLUTIONS, WINDOW_START, type Resolution } from './constants'
import { STAGE_W } from '../ui/constants'

/** Running inside the desktop app. */
export const DESKTOP = isTauri()

export type DisplayMode = 'windowed' | 'fullscreen'

export const dimensions = (res: Exclude<Resolution, 'native'>) => res.split('x').map(Number) as [number, number]

/** The screen the window is on, in screen pixels, and how many of them make one layout pixel. */
export interface Screen {
  width: number
  height: number
  ratio: number
}

/** The screen the window is on, or null outside the desktop app. */
export const screenInfo = async (): Promise<Screen | null> => {
  if (!DESKTOP) return null
  const monitor = await currentMonitor()
  if (!monitor) return null
  return { width: monitor.size.width, height: monitor.size.height, ratio: monitor.scaleFactor }
}

/** The fullscreen resolutions this screen can show, smallest first. Native is always offered as well. */
export const resolutionsFor = (screen: Screen) =>
  RESOLUTIONS.filter((res) => {
    const [w, h] = dimensions(res)
    return w <= screen.width && h <= screen.height && w / screen.ratio / STAGE_W >= MIN_RESOLUTION_SCALE
  })

/**
 * Put the window in the given mode. On start, a windowed window is also given its starting size;
 * after that the player resizes it by hand, and leaving fullscreen brings back whatever size it had.
 */
export const applyDisplay = async (mode: DisplayMode, starting = false) => {
  if (!DESKTOP) return
  const win = getCurrentWindow()
  const fullscreen = mode === 'fullscreen'
  if ((await win.isFullscreen()) !== fullscreen) await win.setFullscreen(fullscreen)
  if (fullscreen || !starting) return
  const { w, h } = WINDOW_START
  await win.setSize(new LogicalSize(w, h))
  // The game needs the whole size for itself. Where the title bar is taken out of it, grow the window by
  // what is missing, so the stage fits at a whole scale instead of dropping a step.
  await nextFrame()
  const short = { w: w - window.innerWidth, h: h - window.innerHeight }
  if (short.w > 0 || short.h > 0) await win.setSize(new LogicalSize(w + Math.max(0, short.w), h + Math.max(0, short.h)))
  await win.center()
}

const nextFrame = () => new Promise<void>((done) => requestAnimationFrame(() => requestAnimationFrame(() => done())))

/** Browser fullscreen, which only works in answer to a click or key press. */
export const toggleBrowserFullscreen = () => {
  if (document.fullscreenElement) return void document.exitFullscreen()
  void document.documentElement.requestFullscreen?.().catch(() => {})
}
