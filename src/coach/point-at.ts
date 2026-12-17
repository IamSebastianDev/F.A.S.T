import { mounted } from '@grainular/nord'
import { STAGE_W } from '../ui/constants'
import { type CoachLine } from './coach'

type Box = { x: number; y: number; w: number; h: number }

const RING_PAD = 6
/** The hand rests on the start, glides to the end, rests, and starts over. */
const LOOP_MS = 2200
const REST = 0.2
const ARRIVE = 0.75
const FADE = 0.92

const centre = ({ x, y, w, h }: Box) => [x + w / 2, y + h / 2]

/** Where the hand is `t` of the way through its loop, between two boxes. */
const handAt = (from: Box, to: Box, t: number) => {
  const f = t < REST ? 0 : t > ARRIVE ? 1 : (t - REST) / (ARRIVE - REST)
  const ease = f * f * (3 - 2 * f)
  const [ax, ay] = centre(from)
  const [bx, by] = centre(to)
  return { x: ax + (bx - ax) * ease, y: ay + (by - ay) * ease, pressed: t >= REST && t <= 0.9, hidden: t > FADE }
}

/**
 * Keeps the rings on what a line is about, and the hand dragging between the first two, while the screen
 * re-renders under them. Targets are looked up every frame, so they may appear late or move.
 */
export const pointAt = (line: CoachLine) =>
  mounted<HTMLElement>((el) => {
    const stage = el.closest<HTMLElement>('.stage')!
    const rings = [...el.querySelectorAll<HTMLElement>('.coach-ring')]
    const hand = el.querySelector<HTMLElement>('.coach-hand')
    let frame = 0

    const place = (now: number) => {
      frame = requestAnimationFrame(place)
      const bounds = stage.getBoundingClientRect()
      const scale = bounds.width / STAGE_W
      const boxes = (line.ring ?? []).map((selector): Box | null => {
        const r = stage.querySelector(selector)?.getBoundingClientRect()
        return r?.width ? { x: (r.left - bounds.left) / scale, y: (r.top - bounds.top) / scale, w: r.width / scale, h: r.height / scale } : null
      })

      rings.forEach((ring, i) => {
        const box = boxes[i]
        ring.style.cssText = box
          ? `display:block;left:${box.x - RING_PAD}px;top:${box.y - RING_PAD}px;width:${box.w + RING_PAD * 2}px;height:${box.h + RING_PAD * 2}px`
          : 'display:none'
      })

      const [from, to] = boxes
      if (!hand || !from || !to) {
        if (hand) hand.style.display = 'none'
        return
      }
      const { x, y, pressed, hidden } = handAt(from, to, (now % LOOP_MS) / LOOP_MS)
      hand.style.display = 'block'
      hand.style.transform = `translate(${x - 10}px, ${y - 4}px) scale(${pressed ? 0.88 : 1})`
      hand.style.opacity = hidden ? '0' : '1'
    }

    frame = requestAnimationFrame(place)
    return () => cancelAnimationFrame(frame)
  })
