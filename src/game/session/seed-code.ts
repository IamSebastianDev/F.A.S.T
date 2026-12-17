/** A season seed as players see and share it: eight hex digits, e.g. 0A3F91C2. */
export const seedCode = (seed: number) => seed.toString(16).toUpperCase().padStart(8, '0')
