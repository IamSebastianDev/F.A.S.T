import { fireCrew } from '../game/season/fire-crew'
import { sfx } from '../fx/sfx'
import { act } from '../state/act'
import { done } from './done'

export const fire = (id: string) => done(act((r) => fireCrew(r, id), sfx.sell))
