import { buyCrew } from '../game/season/buy-crew'
import { sfx } from '../fx/sfx'
import { act } from '../state/act'
import { done } from './done'

export const hire = () => done(act(buyCrew, sfx.buy))
