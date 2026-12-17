/** A plain wait. */
export const wait = (ms: number) => new Promise<void>((done) => setTimeout(done, ms))

/**
 * Waits that a click can cut short. Once skipped, every later hold returns at once, until `reset`.
 * The scoring sequence is built from these, so one click jumps to its result.
 */
export const createHolds = () => {
  let skipped = false
  let cut: (() => void) | null = null

  const hold = (ms: number) => {
    if (skipped) return Promise.resolve()
    return new Promise<void>((done) => {
      const end = () => {
        clearTimeout(timer)
        cut = null
        done()
      }
      const timer = setTimeout(end, ms)
      cut = end
    })
  }

  return {
    hold,
    skipped: () => skipped,
    skip: () => {
      skipped = true
      cut?.()
    },
    reset: () => {
      skipped = false
    },
  }
}
