import { mounted } from '@grainular/nord'
import { sfx } from '../fx/sfx'
import { typing } from './typing'

const CHAR_MS = 28
/** A blip every few characters, like a voice. */
const BLIP_EVERY = 3

/** Types `text` into the element one character at a time, and marks the nearest `.coach` as `said` when done. */
export const typeOut = (text: string) =>
  mounted<HTMLElement>((el) => {
    let shown = 0
    const finish = () => {
      clearInterval(timer)
      if (typing.finish === finish) typing.finish = null
      el.textContent = text
      el.closest('.coach')?.classList.add('said')
    }
    const timer = setInterval(() => {
      shown += 1
      if (shown >= text.length) return finish()
      el.textContent = text.slice(0, shown)
      if (shown % BLIP_EVERY === 0) sfx.tick()
    }, CHAR_MS)
    typing.finish = finish
    return () => {
      clearInterval(timer)
      if (typing.finish === finish) typing.finish = null
    }
  })
