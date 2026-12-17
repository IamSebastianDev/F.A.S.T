import { type Run } from '../season/run'
import { type Profile } from './profile'

export type Save = { v: 1; profile: Profile; run: Run | null; updated: number }
