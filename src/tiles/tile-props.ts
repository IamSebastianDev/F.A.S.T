import { type Fragment, type Subscribable } from '@grainular/nord'
import { type TraitRef } from '../game/car/car'
import { type Subject } from '../state/subject'
import { type Payload } from '../ui/drag/payload'

/** Is this trait visible to the player right now? */
export type Known = (ref: TraitRef) => boolean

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
