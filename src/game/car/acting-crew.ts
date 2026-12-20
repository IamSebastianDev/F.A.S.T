import { CREW } from '../defs/crew'

/** Who does what: each crew member and whose work they do, their own or, for a double, the other's. A double alone does nothing. */
export const actingCrew = (crew: string[]): { id: string; as: string }[] =>
  crew.flatMap((id) => {
    const as = CREW[id].copies ? crew.find((other) => !CREW[other].copies) : id
    return as ? [{ id, as }] : []
  })
