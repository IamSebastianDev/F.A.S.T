// The game window. In the desktop app it is a real window that can be resized and made fullscreen;
// in a browser only fullscreen is possible, and only straight after a click.
import { isTauri } from '@tauri-apps/api/core'
import { LogicalSize, currentMonitor, getCurrentWindow } from '@tauri-apps/api/window'
import { MIN_RESOLUTION_SCALE, RESOLUTIONS, WINDOW_START, type Resolution } from './constants'
import { STAGE_W } from '../ui/constants'

/** How long the window's fullscreen animation is given to finish before its mode is read. */
const SETTLE_MS = 800
let applying = false
let lastApplied = 0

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
  applying = true
  try {
    if ((await win.isFullscreen()) !== fullscreen) await win.setFullscreen(fullscreen)
    if (fullscreen || !starting) return
    await startingSize(win)
  } finally {
    lastApplied = performance.now()
    applying = false
  }
}

/** Set the window's opening size, making up for the title bar, and centre it. */
const startingSize = async (win: ReturnType<typeof getCurrentWindow>) => {
  const { w, h } = WINDOW_START
  await win.setSize(new LogicalSize(w, h))
  // The game needs the whole size for itself. Where the title bar is taken out of it, grow the window by
  // what is missing, so the stage fits at a whole scale instead of dropping a step.
  await nextFrame()
  const short = { w: w - window.innerWidth, h: h - window.innerHeight }
  if (short.w > 0 || short.h > 0) await win.setSize(new LogicalSize(w + Math.max(0, short.w), h + Math.max(0, short.h)))
  await win.center()
}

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
      if (applying || performance.now() - lastApplied < SETTLE_MS) return
      void win.isFullscreen().then((on) => changed(on ? 'fullscreen' : 'windowed'))
    }, SETTLE_MS)
  })
}

const nextFrame = () => new Promise<void>((done) => requestAnimationFrame(() => requestAnimationFrame(() => done())))

/** Browser fullscreen, which only works in answer to a click or key press. */
export const toggleBrowserFullscreen = () => {
  if (document.fullscreenElement) return void document.exitFullscreen()
  void document.documentElement.requestFullscreen?.().catch(() => {})
}
