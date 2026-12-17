// CSS anchor positioning for things on the stage. An element can carry several anchor names at once
// (a dialog and a ring may point at the same panel), so names are added and removed, never overwritten.
// CSS anchor positioning for things on the stage. An element can carry several anchor names at once
// (a dialog and a ring may point at the same panel), so names are added and removed, never overwritten.

/** The anchor names each element carries. */
export const anchorNames = new WeakMap<HTMLElement, Set<string>>()
