/** What every painter of the circuit needs: the canvas, its real size, and how art pixels map to device pixels. */
export type Brush = {
  g: CanvasRenderingContext2D
  /** Backing size in device pixels. */
  width: number
  height: number
  /** Device pixels per art pixel. */
  scale: number
  /** One art pixel, rounded to whole device pixels. */
  unit: number
  /** An art coordinate as a whole device pixel. */
  px: (v: number) => number
  /** Seconds since the page loaded, for animation. */
  time: number
}
