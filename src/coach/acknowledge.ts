import { answer } from './answer'
import { coachLine } from './coach-line'

/** The player clicked OK, or pressed Back. */
export const acknowledge = () => {
  if (coachLine()) answer()
}
