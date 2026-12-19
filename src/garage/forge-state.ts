import { pick } from '../ui/pick'
import { charging } from './charging'
import { forged } from './forged'

/** Classes of a fitted part around an upgrade: straining, then levelled up or broken. */
export const forgeState = (uid: string) => {
  const after = forged.uid !== uid ? '' : `forge-${forged.outcome}`
  return pick(charging, (c) => (c === uid ? 'forge-charging' : after))
}
