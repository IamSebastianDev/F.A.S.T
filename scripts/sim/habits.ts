import { type Habits } from './smart-shop'

/**
 * The money habits that win the smart bot the most seasons, found by trying a grid of them: keep what earns full
 * interest, and spend the rest on restocks. The result changes little around these values.
 */
export const HABITS: Habits = { thrift: 0.012, reserve: 25, maxRestock: 6 }

/**
 * An experienced player, who is not perfect: their opinion of each item is up to a fifth off, and they restock less.
 * The balance aims for them to reach the last weekend in about 90% of seasons with most things unlocked.
 */
export const EXPERIENCED: Habits = { ...HABITS, misjudge: 0.2, maxRestock: 3 }
