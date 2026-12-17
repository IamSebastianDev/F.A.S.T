import { run } from './run'
import { persist } from './persist'
import { stored } from './stored'

export const abandonSeason = () => {
  stored.run = null
  persist()
  run.set(null)
}
