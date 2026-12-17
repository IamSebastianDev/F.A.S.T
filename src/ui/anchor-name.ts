let count = 0

/** A fresh anchor name. */
export const anchorName = (prefix = 'anchor') => `--${prefix}-${count++}`
