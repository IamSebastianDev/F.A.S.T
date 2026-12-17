import { createDirective, on } from '@grainular/nord'
import { sfx } from '../fx/sfx'
import { subjects } from '../input/subjects'
import { hoverEl } from '../state/hover-el'
import { selectEl } from '../state/select-el'
import { selected } from '../state/selected'
import { subjectKey } from '../state/subject-key'
import { drag } from '../ui/drag/drag'
import { pick } from '../ui/pick'
import { type TileProps } from './tile-props'
import { hoverable } from './hoverable'

/** Selection, tap, drag, hover and controller wiring shared by everything you can pick up. */
export const bindTile = ({ subject, payload, onTap, canDrag }: TileProps) => {
  const key = subjectKey(subject)
  const select = () => {
    sfx.select()
    selectEl.set(hoverEl())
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
