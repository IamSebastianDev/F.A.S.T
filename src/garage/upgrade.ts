import { did } from '../coach/did'
import { sfx } from '../fx/sfx'
import { nextLevel } from '../game/car/next-level'
import { upgradePart } from '../game/season/upgrade-part'
import { act } from '../state/act'
import { run } from '../state/run'
import { shake } from '../state/shake'
import { charging } from './charging'
import { forged } from './forged'
import { reselect } from './reselect'

/** The part strains for this long before it holds or breaks; a level without risk needs no suspense. */
const CHARGE_MS = 650
const SAFE_MS = 180
/** How long the animation after it plays. */
const FORGED_MS = 1100

const strike = (uid: string) => {
  charging.set('')
  // Sold, or off to the track, while it was charging.
  if (run()?.stage !== 'shop' || !run()?.parts.some((p) => p.uid === uid)) return
  act((r) => {
    const result = upgradePart(r, uid)
    if (!result) return null
    Object.assign(forged, { uid, outcome: result.outcome, was: r.parts.find((p) => p.uid === uid)!.level })
    return result.run
  })
  if (forged.uid !== uid) return
  if (forged.outcome === 'saved') {
    sfx.saved()
    shake()
  } else if (forged.outcome === 'broke') {
    sfx.broke()
    shake(true)
  } else {
    sfx.upgrade(forged.was + 1)
    shake()
  }
  reselect(uid)
  did('upgrade')
  const { was } = forged
  setTimeout(() => {
    if (forged.uid === uid && forged.was === was) forged.uid = ''
  }, FORGED_MS)
}

/** Put race points into a fitted part: it charges up, then gains a level or breaks. */
export const upgrade = (uid: string) => {
  const r = run()
  const part = r?.parts.find((p) => p.uid === uid)
  if (!r || !part || charging()) return
  // Not possible: the usual buzz, right away.
  if (!upgradePart(r, uid)) return void act(() => null)
  const { risk } = nextLevel(part)!
  forged.uid = ''
  charging.set(uid)
  sfx.charge(risk > 0)
  setTimeout(() => strike(uid), risk > 0 ? CHARGE_MS : SAFE_MS)
}
