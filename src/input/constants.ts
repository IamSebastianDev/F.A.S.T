/** What the cursor can land on. */
export const NAV = 'button, .tile, .slot, .hand-slot'
/** Classes that take an element out of navigation. */
export const SKIPPED = ['dim', 'spent', 'drag-ghost']

/** A held direction repeats after this long, then at this rate. */
export const REPEAT_DELAY_MS = 340
export const REPEAT_MS = 110
/** How far a stick has to be pushed to count as a direction. */
export const STICK_THRESHOLD = 0.55
/** Scrolled per press when a list has nothing further in that direction. */
export const SCROLL_STEP = 160

/** Standard-mapping gamepad buttons. */
export const BUTTONS = [
  [0, 'a'], [1, 'b'], [2, 'x'], [3, 'y'], [4, 'lb'], [5, 'rb'], [9, 'start'],
  [12, 'up'], [13, 'down'], [14, 'left'], [15, 'right'],
] as const

export const ARROW_KEYS = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right' } as const
