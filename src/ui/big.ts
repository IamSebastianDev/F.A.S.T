const UNITS = [
  [1e12, 'T'],
  [1e9, 'B'],
  [1e6, 'M'],
] as const
/** Past this a number is shown in scientific notation. */
const ABSURD = 1e15

/** A whole number for the screen: grouped up to a million, then 1.24M, 3.5B, 2.1T, and 4.2e16. */
export const big = (n: number) => {
  const v = Math.round(n)
  if (Math.abs(v) >= ABSURD) return v.toExponential(1).replace('+', '')
  const unit = UNITS.find(([size]) => Math.abs(v) >= size)
  if (!unit) return v.toLocaleString('en-US')
  const [size, suffix] = unit
  const scaled = v / size
  return `${scaled.toFixed(scaled < 10 ? 2 : scaled < 100 ? 1 : 0)}${suffix}`
}
