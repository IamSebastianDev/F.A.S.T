import { gamepad } from './gamepad'

type Rumbler = Gamepad & { vibrationActuator?: { playEffect?: (type: string, params: object) => Promise<unknown> } }

/** Rumble on the controller in use, if it has motors. */
export const rumble = (ms: number, strength = 0.6) => {
  const pad = gamepad.activePad >= 0 ? (navigator.getGamepads?.()[gamepad.activePad] as Rumbler | null) : null
  const effect = { duration: Math.min(ms * 2.5 + 30, 400), strongMagnitude: strength, weakMagnitude: Math.min(1, strength + 0.2) }
  void pad?.vibrationActuator?.playEffect?.('dual-rumble', effect)?.catch(() => {})
}
