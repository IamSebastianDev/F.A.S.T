import { on } from '@grainular/nord'
import { sfx } from '../fx/sfx'
import { hoverEl } from '../state/hover-el'
import { hovered } from '../state/hovered'
import { type Subject } from '../state/subject'
import { dragging } from '../ui/drag/dragging'

/** Hovering a tile makes it the tooltip's subject. Nothing is hovered while something is being dragged. */
export const hoverable = (subject: Subject) => ({
  enter: on('pointerenter', (e) => {
    if (dragging()) return
    hoverEl.set(e.currentTarget as HTMLElement)
    hovered.set(subject)
    sfx.hover()
  }),
  leave: on('pointerleave', () => {
    if (hovered() === subject) hovered.set(null)
  }),
})
