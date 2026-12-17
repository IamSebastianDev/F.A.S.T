/** A number as a trait shows it: whole, or with up to two decimals. */
export const fmt = (n: number) => (Number.isInteger(n) ? String(n) : n.toFixed(2).replace(/0$/, ''))
