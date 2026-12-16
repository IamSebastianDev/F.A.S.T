import { grain } from '@grainular/grains'
import { createDirective } from '@grainular/nord'
import { buzz, sfx } from '../fx/sfx'

/** Everything that can be picked up. */
export type Payload =
  | { kind: 'shop-part'; i: number }
  | { kind: 'part'; uid: string }
  | { kind: 'shop-crew' }
  | { kind: 'crew'; id: string }
  | { kind: 'shop-cmd'; i: number }
  | { kind: 'cmd'; i: number }
  | { kind: 'hand'; i: number }

interface Zone { accepts: (p: Payload) => boolean; drop: (p: Payload) => void }
const zones = new Map<Element, Zone>()

/** What is in the air right now (null when nothing is). */
export const dragging = grain<Payload | null>(null)

const THRESHOLD = 7

function zoneAt(x: number, y: number, payload: Payload): Element | null {
  for (const el of document.elementsFromPoint(x, y)) {
    let node: Element | null = el
    while (node) {
      const z = zones.get(node)
      if (z?.accepts(payload)) return node
      node = node.parentElement
    }
  }
  return null
}

/**
 * Pointer-driven drag source (mouse and touch). A press that never moves is a tap.
 * The original stays in place, dimmed; a clone follows the pointer.
 */
export const drag = (payload: Payload, onTap?: () => void, enabled: () => boolean = () => true) =>
  createDirective<HTMLElement>((el) => {
    el.style.touchAction = 'none'
    const down = (e: PointerEvent) => {
      if (e.button !== 0) return
      const sx = e.clientX
      const sy = e.clientY
      let ghost: HTMLElement | null = null
      let over: Element | null = null
      let ox = 0
      let oy = 0

      const start = () => {
        const r = el.getBoundingClientRect()
        const scale = r.width / (el.offsetWidth || r.width)
        ghost = el.cloneNode(true) as HTMLElement
        ghost.classList.add('drag-ghost')
        ghost.style.width = `${el.offsetWidth}px`
        ghost.style.height = `${el.offsetHeight}px`
        ghost.style.setProperty('--ghost-scale', String(scale))
        ox = sx - r.left
        oy = sy - r.top
        document.body.appendChild(ghost)
        el.classList.add('drag-src')
        document.body.classList.add('is-dragging')
        dragging.set(payload)
        for (const [node, z] of zones) node.classList.toggle('drop-ok', z.accepts(payload))
        sfx.select()
        buzz(10)
      }

      const move = (ev: PointerEvent) => {
        if (!ghost) {
          if (!enabled() || Math.hypot(ev.clientX - sx, ev.clientY - sy) < THRESHOLD) return
          start()
        }
        ghost!.style.left = `${ev.clientX - ox}px`
        ghost!.style.top = `${ev.clientY - oy}px`
        const next = zoneAt(ev.clientX, ev.clientY, payload)
        if (next !== over) {
          over?.classList.remove('drop-over')
          next?.classList.add('drop-over')
          if (next) { sfx.hover(); buzz(4) }
          over = next
        }
      }

      const end = (ev: PointerEvent) => {
        window.removeEventListener('pointermove', move)
        window.removeEventListener('pointerup', end)
        window.removeEventListener('pointercancel', end)
        if (!ghost) {
          if (ev.type === 'pointerup') onTap?.()
          return
        }
        ghost.remove()
        el.classList.remove('drag-src')
        document.body.classList.remove('is-dragging')
        for (const node of zones.keys()) node.classList.remove('drop-ok', 'drop-over')
        dragging.set(null)
        const zone = ev.type === 'pointerup' && over ? zones.get(over) : undefined
        if (zone) zone.drop(payload)
        else sfx.info()
      }

      window.addEventListener('pointermove', move)
      window.addEventListener('pointerup', end)
      window.addEventListener('pointercancel', end)
    }
    el.addEventListener('pointerdown', down)
    return () => el.removeEventListener('pointerdown', down)
  })

/** Drop target. `accepts` decides whether it lights up for the payload in the air. */
export const drop = (accepts: (p: Payload) => boolean, onDrop: (p: Payload) => void) =>
  createDirective<HTMLElement>((el) => {
    zones.set(el, { accepts, drop: onDrop })
    return () => { zones.delete(el) }
  })
