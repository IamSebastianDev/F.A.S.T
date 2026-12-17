import { CREW } from '../defs/crew'

/** Does anyone on the crew reveal hidden traits? */
export const reveals = (crew: string[]) => crew.some((id) => CREW[id].reveal)
