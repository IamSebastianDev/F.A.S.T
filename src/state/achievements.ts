// Achievements belong to the player, not a career: one record for every save slot, kept on its own.
import { grain } from '@grainular/grains'
import { store } from '../platform/store'
import { ACHIEVEMENTS_KEY } from './achievements-key'
import { type Progress } from './progress'

const blank = (): Progress => ({ earned: {}, tracks: [], slowest: {}, flawlessWeekends: {}, streaks: {}, ended: [] })

const load = (): Progress => {
  try {
    return { ...blank(), ...JSON.parse(store.get(ACHIEVEMENTS_KEY) ?? '{}') }
  } catch {
    return blank()
  }
}

/** The player's achievements. */
export const achievements = grain<Progress>(load())
