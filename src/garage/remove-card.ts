import { sellCard } from '../game/season/sell-card'
import { sfx } from '../fx/sfx'
import { act } from '../state/act'
import { done } from './done'

export const removeCard = (deckIdx: number) => done(act((r) => sellCard(r, deckIdx), sfx.sell))
