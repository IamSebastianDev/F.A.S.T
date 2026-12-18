import { type Habits } from './smart-shop'

/**
 * The money habits that win the smart bot the most seasons, found by trying a grid of them: keep what earns full
 * interest, and spend the rest on restocks. The result changes little around these values.
 */
export const HABITS: Habits = { thrift: 0.012, reserve: 25, maxRestock: 6 }
