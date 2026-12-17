/** How the cars move along the path. */
export const CAR_MOTION = {
  /** How fast a car closes on its target each frame, and when it counts as moving. */
  EASE: 0.09,
  MOVING: 0.0015,
  ARRIVED: 0.0005,
  /** How far ahead on the path a car looks to find its heading. */
  HEADING_LOOKAHEAD: 0.006,
}
