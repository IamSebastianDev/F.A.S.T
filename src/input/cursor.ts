// The focus cursor: one highlighted element that moves spatially between tiles and buttons. Where it starts, where
// it goes back to and what it remembers are declared in the markup with focus groups (see NAV in nav.ts).
import './cursor.css'

/** Where the cursor is, and what it remembers to find its way back after a re-render. */
export const cursor: {
  root: HTMLElement | null
  focusEl: HTMLElement | null
  lastScope: Element | null
  lastRect: DOMRect | null
  lastKey: string
  /** Keep the cursor on the same item after a move re-renders it. */
  follow: boolean
  /** The home group (`data-nav-home`) the cursor is in, by name, noted while it is still attached. */
  inHome: string | null
  /** The home group the cursor was pushed out of, to go back to once it has items again. Moving clears it. */
  home: string | null
  /** For groups with `data-nav-remember`: the place of the last item the cursor was on, by group name. */
  memory: Map<string, number>
  /** Where the cursor was on the screen when a dialog opened over it, to go back to when it closes. */
  onScreen: HTMLElement | null
} = { root: null, focusEl: null, lastScope: null, lastRect: null, lastKey: '', follow: false, inHome: null, home: null, memory: new Map(), onScreen: null }
