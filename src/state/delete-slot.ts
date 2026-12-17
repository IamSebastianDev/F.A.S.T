import { eraseSave } from '../game/career/erase-save'
import { saves } from './saves'

export const deleteSlot = (i: number) => {
  eraseSave(i)
  saves.update((all) => all.map((x, k) => (k === i ? null : x)))
}
