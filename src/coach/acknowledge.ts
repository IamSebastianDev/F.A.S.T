import { answer } from './answer'
import { coachLine } from './coach-line'
import { typing } from './typing'

/** The player clicked OK, or pressed Back. While the line is still being typed that shows the rest; only then does it close. */
export const acknowledge = () => {
  if (typing.finish) return typing.finish()
  if (coachLine()) answer()
}
