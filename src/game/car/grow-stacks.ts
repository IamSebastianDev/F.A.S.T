import { CREW } from '../defs/crew'
import { type Stacks } from './stacks'

/** The crew's counts after something happened. Every member counts for themselves; a double uses the other's. */
export const growStacks = (crew: string[], stacks: Stacks, event: string): Stacks =>
  Object.fromEntries(
    crew.map((id) => {
      const stack = CREW[id].stack
      const now = stacks[id] ?? 0
      return [id, stack?.until === event ? 0 : stack?.on === event ? now + 1 : now]
    }),
  )
