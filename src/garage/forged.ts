import { type UpgradeOutcome } from '../game/season/upgrade-outcome'

/** The last upgrade, while its animation plays: the part, how it went, and the level it had. */
export const forged: { uid: string; outcome: UpgradeOutcome; was: number } = { uid: '', outcome: 'up', was: 0 }
