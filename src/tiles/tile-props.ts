import { type Fragment, type Subscribable } from '@grainular/nord'
import { type Subject } from '../state/subject'
import { type Payload } from '../ui/drag/payload'

/** What every tile takes: what it stands for and how it can be picked up. */
export type TileProps = {
  subject: Subject
  payload?: Payload
  onTap?: () => void
  canDrag?: () => boolean
  /** Extra reactive classes (firing, dimmed, armed…). */
  state?: Subscribable<string> | string
  /** Floating score pop, rendered on the tile. */
  pop?: Fragment
}
