import { RULES } from '../rules'

/** Condition a car loses on every section before weather, traits and cards: less with Reliability, down to none. */
export const baseWear = (reliability: number) => Math.max(0, RULES.wear.base - reliability * RULES.wear.perReliability)
