import { type Run } from './run'

/** Drag a fitted part to another bay; everything between shifts along. */
export const movePartTo = (run: Run, uid: string, index: number): Run | null => {
  const from = run.parts.findIndex((p) => p.uid === uid)
  const to = Math.min(index, run.parts.length - 1)
  if (from < 0 || from === to) return null
  const parts = [...run.parts]
  const [p] = parts.splice(from, 1)
  parts.splice(to, 0, p)
  return { ...run, parts }
}
