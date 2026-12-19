import { scrapCard } from '../game/season/scrap-card'
import { sfx } from '../fx/sfx'
import { act } from '../state/act'
import { done } from './done'

export const removeCard = (deckIdx: number) => done(act((r) => scrapCard(r, deckIdx), sfx.reroll))
