import { dialogStack } from './dialog-stack'

/** The dialog in front, if any. Controller navigation stays inside it. */
export const topDialog = (): HTMLDialogElement | null => dialogStack[dialogStack.length - 1] ?? null
