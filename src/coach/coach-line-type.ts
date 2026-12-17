export type CoachLine = {
  text: string
  /** What the radio card is placed against, as a selector. Defaults to the screen. */
  anchor?: string
  /** How it lines up inside that, as CSS `place-self`. Defaults to bottom left. */
  place?: string
  /** Selectors of what the line is about; each gets a ring. */
  ring?: string[]
  /** Show a hand dragging from the first ring to the second. */
  hand?: boolean
  /** The line that follows once this one is answered. */
  then?: string
  /** Someone other than Gus on the radio: a legend, in their colour. */
  from?: { name: string; role: string; color: string }
}
