/**
 * How the cursor moves between elements, and the markup that steers it.
 *
 * Items: buttons, tiles, career slots and hand cards, and anything with `data-nav-item`. An item (or anything
 * around it) with `data-nav-off` cannot be landed on right now.
 *
 * Groups, `data-nav-group="name"` on an element around items (or on an item itself):
 * - `data-nav-start`: on an item, where a screen or dialog starts; the first one in the scope wins.
 * - `data-nav-home`: when the cursor is pushed out of the group because its items went away, it goes back as soon
 *   as the group has items again, unless the player moved it in between.
 * - `data-nav-remember`: coming back to the group (reopening a dialog) puts the cursor where it last was.
 * - `data-nav-scroll`: on a scrolling list, scrolled a step when there is nothing further in that direction.
 */
export const NAV = {
  /** What the cursor can land on. */
  TARGETS: 'button, .tile, .slot, .hand-slot, [data-nav-item]',
  /** Scrolled per press when a list has nothing further in that direction. */
  SCROLL_STEP: 160,
}
