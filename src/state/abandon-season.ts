import { run } from './run'
import { persist } from './persist'
import { foldSeason } from './fold-season'

export const abandonSeason = () => {
  foldSeason()
  persist()
  run.set(null)
}
