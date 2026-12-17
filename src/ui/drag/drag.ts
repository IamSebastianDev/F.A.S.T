import { buzz } from '../../fx/buzz'
import { sfx } from '../../fx/sfx'
import { THRESHOLD } from './constants'
import { dragging } from './dragging'
import { type Payload } from './payload'
import { zoneAt } from './zone-at'
import { zones } from './zones'
import './drag.css'
import { createDirective } from '@grainular/nord'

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
    // A click that no pointer made (controller, keyboard) counts as a tap.
    const click = (e: MouseEvent) => { if (e.detail === 0) onTap?.() }
    el.addEventListener('pointerdown', down)
    el.addEventListener('click', click)
    return () => { el.removeEventListener('pointerdown', down); el.removeEventListener('click', click) }
  })
