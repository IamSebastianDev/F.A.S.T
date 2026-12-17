import { type CoachLine } from './coach-line-type'
import { COACH } from './coach'
import { spoken } from './spoken'

/** A line by id, from coach.json or made up during play. */
export const lineOf = (id: string): CoachLine | undefined => COACH.lines[id] ?? spoken[id]
