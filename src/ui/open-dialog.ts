import { mounted } from '@grainular/nord'
import { dialogStack } from './dialog-stack'
import { topDialog } from './top-dialog'

/**
 * Only the dialog in front can be used: every other part of the stage, earlier dialogs included, is inert.
 *
 * Dialogs are opened in place (`show()`) rather than in the top layer, because the top layer sits outside
 * the scaled stage and could not anchor to anything on it. This does what `showModal()` would otherwise do.
 */
const settle = (stage: Element) => {
  const top = topDialog()
  for (const child of stage.children) {
    if (child instanceof HTMLElement) child.inert = !!top && child !== top
  }
  dialogStack.forEach((dialog, depth) => dialog.style.setProperty('--depth', `${depth}`))
}

/** Opens a `<dialog>` when it is mounted and closes it when it goes. */
export const openDialog = mounted<HTMLDialogElement>((el) => {
  const stage = el.parentElement
  el.show()
  dialogStack.push(el)
  if (stage) settle(stage)
  return () => {
    dialogStack.splice(dialogStack.indexOf(el) >>> 0, 1)
    el.close()
    if (stage) settle(stage)
  }
})
