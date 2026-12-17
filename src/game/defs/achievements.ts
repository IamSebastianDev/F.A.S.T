import achievementsJson from '../../content/achievements.json'
import { type AchievementDef } from './achievement-def'

export const ACHIEVEMENTS = achievementsJson as unknown as AchievementDef[]
