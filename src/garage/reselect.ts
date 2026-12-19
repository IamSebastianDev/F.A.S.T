import { subjects } from '../input/subjects'
import { hoverEl } from '../state/hover-el'
import { hovered } from '../state/hovered'
import { run } from '../state/run'
import { selectEl } from '../state/select-el'
import { selected } from '../state/selected'

/** Keep a fitted part selected after it changed: its tile was drawn anew. */
export const reselect = (uid: string) => {
  const part = run()?.parts.find((p) => p.uid === uid)
  const tile = [...document.querySelectorAll<HTMLElement>('.baytile')].find((el) => {
    const s = subjects.get(el)
    return s?.kind === 'part' && s.part.uid === uid
  })
  if (!part || !tile) return
  const subject = { kind: 'part' as const, part, owned: true }
  selectEl.set(tile)
  if (hovered()) {
    hoverEl.set(tile)
    hovered.set(subject)
  }
  selected.set(subject)
}
