import { mounted } from '@grainular/nord'
import { DESKTOP } from '../platform/desktop'
import { dimensions } from '../platform/dimensions'
import { settings } from '../settings'
import { STAGE } from '../ui/stage'

/** Below this the stage would be unreadable in steps, so it simply fits the window. */
const MIN_STEPPED_SCALE = 0.5

/** The scale a chosen fullscreen resolution asks for, or null when the screen is simply filled. */
const chosen = (dpr: number) => {
  const { display, resolution } = settings()
  if (!DESKTOP || display !== 'fullscreen' || resolution === 'native') return null
  return dimensions(resolution)[0] / dpr / STAGE.W
}

/**
 * Scales the stage to the window.
 * Sharp scaling moves in steps of one screen pixel per CSS pixel. The art sits on a 2px grid and the type scale
 * on whole font pixels (theme.css), so at those steps both land on whole screen pixels and the pixel fonts are
 * drawn crisp, without smoothing. Fill fits the window exactly; text is smoothed then, as it falls between pixels.
 * In fullscreen at a chosen resolution, the stage takes exactly that many screen pixels, centred.
 */
export const fitStage = mounted<HTMLElement>((el) => {
  const apply = () => {
    const dpr = window.devicePixelRatio || 1
    const fit = Math.min(window.innerWidth / STAGE.W, window.innerHeight / STAGE.H)
    const step = 1 / dpr
    const stepped = Math.floor(fit / step) * step
    const { scaling } = settings()
    const sharp = scaling !== 'fill' && stepped >= MIN_STEPPED_SCALE
    const fixed = chosen(dpr)
    const scale = Math.min(fit, fixed ?? (sharp ? stepped : fit))
    // Expand: the stage keeps its sharp scale and grows to the window, never below 1280×720.
    const grow = scaling === 'expand' && fixed == null
    const w = grow ? Math.max(STAGE.W, Math.floor(window.innerWidth / scale)) : STAGE.W
    const h = grow ? Math.max(STAGE.H, Math.floor(window.innerHeight / scale)) : STAGE.H
    const snap = (v: number) => Math.round(v * dpr) / dpr

    // Crisp only where every type step is whole screen pixels. The smallest step is half a font pixel, so a CSS
    // pixel has to be an even number of screen pixels: Retina at ×1 or ×2, a plain screen at ×2.
    const screenPx = scale * dpr
    const whole = Math.abs(screenPx - Math.round(screenPx)) < 1e-6
    document.documentElement.classList.toggle('crisp-text', whole && Math.round(screenPx) % 2 === 0)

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
