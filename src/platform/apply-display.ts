import { LogicalSize, getCurrentWindow } from '@tauri-apps/api/window'
import { WINDOW_START } from './window-start'
import { DESKTOP } from './desktop'
import { type DisplayMode } from './display-mode'
import { display } from './display'

/**
 * Put the window in the given mode. On start, a windowed window is also given its starting size;
 * after that the player resizes it by hand, and leaving fullscreen brings back whatever size it had.
 */
export const applyDisplay = async (mode: DisplayMode, starting = false) => {
  if (!DESKTOP) return
  const win = getCurrentWindow()
  const fullscreen = mode === 'fullscreen'
  display.applying = true
  try {
    if ((await win.isFullscreen()) !== fullscreen) await win.setFullscreen(fullscreen)
    if (fullscreen || !starting) return
    await startingSize(win)
  } finally {
    display.lastApplied = performance.now()
    display.applying = false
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

const nextFrame = () => new Promise<void>((done) => requestAnimationFrame(() => requestAnimationFrame(() => done())))
