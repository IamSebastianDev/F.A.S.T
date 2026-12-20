/**
 * What the player can ask of the screen or dialog in front, whatever button it is on: use what the cursor is on, sell
 * or remove it, the screen's own extra, or a step back or forward (a fitted part, a row of tabs).
 */
export type Action = 'confirm' | 'remove' | 'special' | 'previous' | 'next'
