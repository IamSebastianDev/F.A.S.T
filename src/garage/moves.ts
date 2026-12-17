// What the player can do in the garage. Drag and drop, the tooltip buttons and the controller all go through these.
import { did, say } from '../coach/coach'
import { buyCard, buyCrew, buyPart, fireCrew, movePart, movePartTo, reroll, sellCard, sellPart } from '../game/season/garage-actions'
import { sfx } from '../fx/sfx'
import { act, run } from '../state/run'
import { selected } from '../state/subject'

/** How long a part counts as "just dropped", for its landing animation. */
const LANDING_MS = 400

let landed = ''
/** uid of the part that was just fitted or moved. */
export const justLanded = () => landed

const land = (uid: string) => {
  landed = uid
  setTimeout(() => {
    if (landed === uid) landed = ''
  }, LANDING_MS)
}

/** Run a move; on success the selection is put away. */
const done = (ok: boolean) => {
  if (ok) selected.set(null)
  return ok
}

export const buyPartAt = (shopIdx: number, bay?: number) => {
  const offer = run()?.shop.parts[shopIdx]
  if (!offer || !done(act((r) => buyPart(r, shopIdx, bay), sfx.buy))) return
  land(offer.uid)
  did('shop')
  say('order')
}

export const hire = () => done(act(buyCrew, sfx.buy))
export const buyCardAt = (shopIdx: number) => done(act((r) => buyCard(r, shopIdx), sfx.buy))
export const sell = (uid: string) => done(act((r) => sellPart(r, uid), sfx.sell))
export const fire = (id: string) => done(act((r) => fireCrew(r, id), sfx.sell))
export const removeCard = (deckIdx: number) => done(act((r) => sellCard(r, deckIdx), sfx.sell))
export const restock = () => done(act(reroll, sfx.reroll))

/** Drop a fitted part on another bay. */
export const moveTo = (uid: string, bay: number) => {
  if (act((r) => movePartTo(r, uid, bay), sfx.select)) land(uid)
}

/** Shift a fitted part one bay earlier or later. Returns false at either end. */
export const shift = (uid: string, by: -1 | 1) =>
  act((r) => {
    const next = movePart(r, uid, by)
    return next === r ? null : next
  }, sfx.select)
