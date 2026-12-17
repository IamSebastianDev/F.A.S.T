import { mounted } from '@grainular/nord'
import { sfx } from '../fx/sfx'

const CHAR_MS = 28
/** A blip every few characters, like a voice. */
const BLIP_EVERY = 3

/** Types `text` into the element one character at a time, and marks the nearest `.coach` as `said` when done. */
export const typeOut = (text: string) =>
  mounted<HTMLElement>((el) => {
    let shown = 0
    const timer = setInterval(() => {
      shown += 1
      el.textContent = text.slice(0, shown)
      if (shown % BLIP_EVERY === 0) sfx.tick()
      if (shown < text.length) return
      clearInterval(timer)
      el.closest('.coach')?.classList.add('said')
    }, CHAR_MS)
    return () => clearInterval(timer)
  })
