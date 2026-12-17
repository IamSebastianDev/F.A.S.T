import { reroll } from '../game/season/reroll'
import { sfx } from '../fx/sfx'
import { act } from '../state/act'
import { done } from './done'

export const restock = () => done(act(reroll, sfx.reroll))
