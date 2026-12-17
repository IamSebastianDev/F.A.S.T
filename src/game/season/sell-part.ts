import { sellValue } from '../car/sell-value'
import { type Run } from './run'

export const sellPart = (run: Run, uid: string): Run => {
  const p = run.parts.find((x) => x.uid === uid)
  return p ? { ...run, money: run.money + sellValue(p), parts: run.parts.filter((x) => x !== p) } : run
}
