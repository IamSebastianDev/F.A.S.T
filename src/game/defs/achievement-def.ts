import { type AchievementWhen } from './achievement-when'

export type AchievementDef = {
  id: string
  name: string
  text: string
  /** Hidden ones show as a question mark until earned. */
  hidden?: boolean
  when: AchievementWhen
}
