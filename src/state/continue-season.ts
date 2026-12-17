import { run } from './run'
import { stored } from './stored'

export const continueSeason = () => {
  if (stored.run) run.set(stored.run)
}
