/** How the cursor moves between elements. */
export const NAV = {
  /** What the cursor can land on. */
  TARGETS: 'button, .tile, .slot, .hand-slot',
  /** Classes that take an element out of navigation. */
  SKIPPED: ['dim', 'spent', 'drag-ghost'],
  /** Scrolled per press when a list has nothing further in that direction. */
  SCROLL_STEP: 160,
}
