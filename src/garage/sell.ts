import { sellPart } from '../game/season/sell-part'
import { sfx } from '../fx/sfx'
import { act } from '../state/act'
import { done } from './done'

export const sell = (uid: string) => done(act((r) => sellPart(r, uid), sfx.sell))
