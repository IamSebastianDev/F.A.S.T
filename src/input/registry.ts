// What screens and tiles tell the controller layer about themselves.
import { grain } from '@grainular/grains'
import { mounted } from '@grainular/nord'
import { type Subject } from '../state/subject'

export type PadBtn = 'a' | 'b' | 'x' | 'y' | 'lb' | 'rb'
export type Dir = 'up' | 'down' | 'left' | 'right'
/** Return 'follow' to keep the cursor on the same item after it moves. */
export type PadHandler = (btn: PadBtn, subject: Subject | null) => boolean | 'follow'
export type Hint = { btn: string; text: string }

/** What each tile stands for, so button presses can act on the focused one. */
export const subjects = new WeakMap<Element, Subject>()
/** True while the cursor is driven by a controller or the arrow keys. */
export const usingPad = grain(false)
/** True while a controller is connected: the hints show its buttons instead of the keyboard's. */
export const padConnected = grain(false)
export const hints = grain<Hint[]>([])

let handler: PadHandler | null = null
/** The face-button actions of the screen that is showing. */
export const padHandler = () => handler

/** Screen directive: register face-button actions and the hints that describe them. */
export const onPad = (fn: PadHandler, list: Hint[]) =>
  mounted(() => {
    handler = fn
    hints.set(list)
    return () => {
      if (handler !== fn) return
      handler = null
      hints.set([])
    }
  })
