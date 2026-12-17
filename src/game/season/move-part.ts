import { type Run } from './run'

export const movePart = (run: Run, uid: string, dir: -1 | 1): Run => {
  const i = run.parts.findIndex((p) => p.uid === uid)
  const j = i + dir
  if (i < 0 || j < 0 || j >= run.parts.length) return run
  const parts = [...run.parts]
  ;[parts[i], parts[j]] = [parts[j], parts[i]]
  return { ...run, parts }
}
