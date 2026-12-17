/** How a gamepad is read. */
export const PAD = {
  /** A held direction repeats after this long, then at this rate. */
  REPEAT_DELAY_MS: 340,
  REPEAT_MS: 110,
  /** How far a stick has to be pushed to count as a direction. */
  STICK_THRESHOLD: 0.55,
  /** Standard-mapping gamepad buttons. */
  BUTTONS: [
    [0, 'a'], [1, 'b'], [2, 'x'], [3, 'y'], [4, 'lb'], [5, 'rb'], [9, 'start'],
    [12, 'up'], [13, 'down'], [14, 'left'], [15, 'right'],
  ] as const,
}
