/** The share of cards that fit their section, in words; a dash before the first one. */
export const fitRate = (fits: number, plays: number) => (plays ? `${Math.round((fits / plays) * 100)}%` : '–')
