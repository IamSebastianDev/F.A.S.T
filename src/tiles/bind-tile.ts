import { createDirective, on } from '@grainular/nord'
import { sfx } from '../fx/sfx'
import { subjects } from '../input/registry'
import { hoverRect, hovered, selectRect, selected, subjectKey, type Subject } from '../state/subject'
import { drag } from '../ui/drag/drag'
import { dragging } from '../ui/drag/dragging'
import { pick } from '../ui/pick'
import { type TileProps } from './tile-props'

/** Hovering a tile makes it the tooltip's subject. Nothing is hovered while something is being dragged. */
export const hoverable = (subject: Subject) => ({
  enter: on('pointerenter', (e) => {
    if (dragging()) return
    hoverRect.set((e.currentTarget as HTMLElement).getBoundingClientRect())
    hovered.set(subject)
    sfx.hover()
  }),
  leave: on('pointerleave', () => {
    if (hovered() === subject) hovered.set(null)
  }),
})

/** Selection, tap, drag, hover and controller wiring shared by everything you can pick up. */
export const bindTile = ({ subject, payload, onTap, canDrag }: TileProps) => {
  const key = subjectKey(subject)
  const select = () => {
    sfx.select()
    selectRect.set(hoverRect())
    selected.set(subjectKey(selected()) === key ? null : subject)
  }
  const tap = onTap ?? select

  return {
    ...hoverable(subject),
    sel: pick(selected, (s) => (subjectKey(s) === key ? 'sel' : '')),
    grab: payload ? drag(payload, tap, canDrag) : on('click', tap),
    /** Lets the controller cursor know what this element stands for. */
    reg: createDirective<HTMLElement>((el) => {
      subjects.set(el, subject)
      return () => {}
    }),
  }
}
