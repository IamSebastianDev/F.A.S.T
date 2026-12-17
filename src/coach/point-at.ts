import { mounted } from '@grainular/nord'
import { anchorName } from '../ui/anchor-name'
import { follow } from '../ui/follow'
import { type CoachLine } from './coach-line-type'

/** The hand rests on the start, glides to the end, rests, and starts over. */
const LOOP_MS = 2200
const REST = 0.2
const ARRIVE = 0.75
const LIFT = 0.9
const FADE = 0.92
/** The hand's fingertip, from the corner of its sprite. */
const TIP = { x: 10, y: 4 }

const centre = (el: HTMLElement) => [el.offsetLeft + el.offsetWidth / 2, el.offsetTop + el.offsetHeight / 2]

/**
 * Rings around what a line is about, and a hand dragging from the first to the second.
 * The rings are anchored to their targets with CSS, so they follow them on their own; the hand reads
 * where the rings ended up and moves between them.
 */
export const pointAt = (line: CoachLine) =>
  mounted<HTMLElement>((layer) => {
    const stage = document.querySelector('.stage')
    const rings = [...layer.querySelectorAll<HTMLElement>('.coach-ring')]
    const hand = layer.querySelector<HTMLElement>('.coach-hand')
    if (!stage) return () => {}

    const stops = (line.ring ?? []).map((selector, i) => {
      const ring = rings[i]
      const name = anchorName('ring')
      ring.style.setProperty('position-anchor', name)
      return follow(stage, selector, name, (found) => {
        ring.hidden = !found
      })
    })

    let frame = 0
    const glide = (now: number) => {
      frame = requestAnimationFrame(glide)
      const [from, to] = rings
      if (!hand || !from || !to || from.hidden || to.hidden) {
        if (hand) hand.hidden = true
        return
      }
      const t = (now % LOOP_MS) / LOOP_MS
      const f = t < REST ? 0 : t > ARRIVE ? 1 : (t - REST) / (ARRIVE - REST)
      const ease = f * f * (3 - 2 * f)
      const [ax, ay] = centre(from)
      const [bx, by] = centre(to)
      hand.hidden = false
      hand.style.transform = `translate(${ax + (bx - ax) * ease - TIP.x}px, ${ay + (by - ay) * ease - TIP.y}px) scale(${t >= REST && t <= LIFT ? 0.88 : 1})`
      hand.style.opacity = t > FADE ? '0' : '1'
    }
    frame = requestAnimationFrame(glide)

    return () => {
      cancelAnimationFrame(frame)
      for (const stop of stops) stop()
    }
  })
