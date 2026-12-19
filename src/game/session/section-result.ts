import { type Score } from '../scoring/score'
import { type Deeds } from './deeds'
import { type Session } from './session'

export type SectionResult = { session: Session; score: Score; blockedBy: string | null; /** What this section earned race points for. */ deeds: Deeds }
