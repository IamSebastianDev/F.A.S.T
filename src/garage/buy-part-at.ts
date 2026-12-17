import { did } from '../coach/did'
import { say } from '../coach/say'
import { buyPart } from '../game/season/buy-part'
import { sfx } from '../fx/sfx'
import { act } from '../state/act'
import { run } from '../state/run'
import { done } from './done'
import { land } from './land'

export const buyPartAt = (shopIdx: number, bay?: number) => {
  const offer = run()?.shop.parts[shopIdx]
  if (!offer || !done(act((r) => buyPart(r, shopIdx, bay), sfx.buy))) return
  land(offer.uid)
  did('shop')
  say('order')
}
