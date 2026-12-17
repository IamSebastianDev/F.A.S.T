import { buyCard } from '../game/season/buy-card'
import { sfx } from '../fx/sfx'
import { act } from '../state/act'
import { done } from './done'

export const buyCardAt = (shopIdx: number) => done(act((r) => buyCard(r, shopIdx), sfx.buy))
