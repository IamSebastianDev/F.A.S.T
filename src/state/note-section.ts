import { reportFacts } from './report-facts'

/** A section has been scored on track. */
export const noteSection = (boost: number, pace: number) => reportFacts({ on: 'section', boost, pace })
