/** Podium colours by finishing place (0-based). Anything below third has none. */
export const MEDAL = ['var(--gold)', 'var(--silver)', 'var(--bronze)']

export const onPodium = (pos: number) => pos < MEDAL.length
