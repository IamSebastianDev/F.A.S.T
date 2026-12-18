/** The line being typed out right now: call `finish` to show the rest of it at once. Null once it is all there. */
export const typing: { finish: (() => void) | null } = { finish: null }
