import { type TraitRef } from '../car/trait-ref'
import { type Profile } from '../career/profile'
import { profileChanges } from '../career/profile-changes'
import { type Run } from './run'

/** A trait showed itself: the career learns it, or the part's defect becomes known. */
export const discover = (run: Run, profile: Profile, ref: TraitRef): { run: Run; profile: Profile } => {
  const inst = run.parts.find((p) => p.uid === ref.uid)
  if (!inst) return { run, profile }
  if (ref.trait === 'defect') return { run: { ...run, parts: run.parts.map((p) => (p === inst ? { ...p, defectKnown: true } : p)) }, profile }
  return { run: { ...run, parts: [...run.parts] }, profile: profileChanges.learn(profile, inst.defId, ref.trait) }
}
