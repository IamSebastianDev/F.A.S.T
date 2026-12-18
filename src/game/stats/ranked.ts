/** Ids with their counts, most first; ids the game no longer has are left out. */
export const ranked = (counts: Record<string, number>, exists: (id: string) => boolean): [id: string, n: number][] =>
  Object.entries(counts).filter(([id]) => exists(id)).sort(([, a], [, b]) => b - a)
