// The focus cursor: one highlighted element that moves spatially between tiles and buttons.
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
  /** The cursor was on the main button, and should return to it when it reappears. */
  wantGo: boolean
} = { root: null, focusEl: null, lastScope: null, lastRect: null, lastKey: '', follow: false, wantGo: false }
