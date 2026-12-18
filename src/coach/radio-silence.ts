import { coachLine } from './coach-line'

/** Resolves once nobody is on the radio: at once if it is quiet already. */
export const radioSilence = () =>
  new Promise<void>((done) => {
    if (!coachLine()) return done()
    const stop = coachLine.subscribe((id) => {
      if (id) return
      stop()
      done()
    })
  })
