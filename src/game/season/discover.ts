import { type PartInstance, type TraitRef } from '../car/car'
import { PART } from '../defs/parts'
import { K } from '../career/profile'
import { type Run } from './run'

export const revealAll = (parts: PartInstance[]): PartInstance[] => {
  return parts.map((p) => {
    PART[p.defId].traits.forEach((_, i) => K.learn(p.defId, i))
    return { ...p, defectKnown: true }
  })
}

export const discover = (run: Run, ref: TraitRef): Run => {
  const inst = run.parts.find((p) => p.uid === ref.uid)
  if (!inst) return run
  if (ref.trait === 'defect') return { ...run, parts: run.parts.map((p) => (p === inst ? { ...p, defectKnown: true } : p)) }
  K.learn(inst.defId, ref.trait)
  return { ...run, parts: [...run.parts] }
}
