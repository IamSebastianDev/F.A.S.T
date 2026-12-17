import { mounted } from '@grainular/nord'
import { DESKTOP, dimensions } from '../platform/display'
import { settings } from '../settings'
import { STAGE_H, STAGE_W } from '../ui/constants'

/** Below this the stage would be unreadable in steps, so it simply fits the window. */
const MIN_STEPPED_SCALE = 0.5

/**
 * Scales the stage to the window.
 * The art is built on a 2px unit (borders, sprite cells), so the stage grows in steps that keep that unit
 * on whole device pixels, and it is placed on a whole pixel. Text and borders stay sharp that way.
 * With scaling set to fill, it fits the window exactly instead.
 * In fullscreen at a chosen resolution, the stage takes exactly that many screen pixels, centred.
 */
/** The scale a chosen fullscreen resolution asks for, or null when the screen is simply filled. */
const chosen = (dpr: number) => {
  const { display, resolution } = settings()
  if (!DESKTOP || display !== 'fullscreen' || resolution === 'native') return null
  return dimensions(resolution)[0] / dpr / STAGE_W
}

export const fitStage = mounted<HTMLElement>((el) => {
  const apply = () => {
    const dpr = window.devicePixelRatio || 1
    const fit = Math.min(window.innerWidth / STAGE_W, window.innerHeight / STAGE_H)
    const step = 1 / (2 * dpr)
    const stepped = Math.floor(fit / step) * step
    const { scaling } = settings()
    const sharp = scaling !== 'fill' && stepped >= MIN_STEPPED_SCALE
    const fixed = chosen(dpr)
    const scale = Math.min(fit, fixed ?? (sharp ? stepped : fit))
    // Expand: the stage keeps its sharp scale and grows to the window, never below 1280×720.
    const grow = scaling === 'expand' && fixed == null
    const w = grow ? Math.max(STAGE_W, Math.floor(window.innerWidth / scale)) : STAGE_W
    const h = grow ? Math.max(STAGE_H, Math.floor(window.innerHeight / scale)) : STAGE_H
    const snap = (v: number) => Math.round(v * dpr) / dpr

    el.style.setProperty('--scale', `${scale}`)
    el.style.setProperty('--stage-w', `${w}px`)
    el.style.setProperty('--stage-h', `${h}px`)
    el.style.setProperty('--ox', `${snap((window.innerWidth - w * scale) / 2)}px`)
    el.style.setProperty('--oy', `${snap((window.innerHeight - h * scale) / 2)}px`)
  }

  apply()
  window.addEventListener('resize', apply)
  const stop = settings.subscribe(apply)
  return () => {
    stop()
    window.removeEventListener('resize', apply)
  }
})
