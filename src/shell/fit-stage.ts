import { mounted } from '@grainular/nord'
import { STAGE_H, STAGE_W } from '../ui/constants'

/** Below this the stage would be unreadable in steps, so it simply fits the window. */
const MIN_STEPPED_SCALE = 0.5

/**
 * Scales the stage to the window.
 * The art is built on a 2px unit (borders, sprite cells), so the stage grows in steps that keep that unit
 * on whole device pixels, and it is placed on a whole pixel. Text and borders stay sharp that way.
 */
export const fitStage = mounted<HTMLElement>((el) => {
  const apply = () => {
    const dpr = window.devicePixelRatio || 1
    const fit = Math.min(window.innerWidth / STAGE_W, window.innerHeight / STAGE_H)
    const step = 1 / (2 * dpr)
    const stepped = Math.floor(fit / step) * step
    const scale = stepped >= MIN_STEPPED_SCALE ? stepped : fit
    const snap = (v: number) => Math.round(v * dpr) / dpr

    el.style.setProperty('--scale', `${scale}`)
    el.style.setProperty('--ox', `${snap((window.innerWidth - STAGE_W * scale) / 2)}px`)
    el.style.setProperty('--oy', `${snap((window.innerHeight - STAGE_H * scale) / 2)}px`)
  }

  apply()
  window.addEventListener('resize', apply)
  return () => window.removeEventListener('resize', apply)
})
