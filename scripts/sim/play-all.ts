import { fork } from 'node:child_process'
import { availableParallelism } from 'node:os'
import { fileURLToPath } from 'node:url'
import { type Player, type Season } from './play-season'
import { type Job } from './worker'

const BATCH = 5
/** Cores left to whoever is using the computer. */
const SPARE = 2

/** Every player plays every seed, spread over processes. Results come back per player, in the order of the seeds. */
export const playAll = (players: Player[], seeds: number[]): Promise<Season[][]> =>
  new Promise((resolve, reject) => {
    const jobs: (Job & { at: number; who: number })[] = []
    players.forEach((player, who) => {
      for (let at = 0; at < seeds.length; at += BATCH) jobs.push({ id: jobs.length, seeds: seeds.slice(at, at + BATCH), player, at, who })
    })
    const out: Season[][] = players.map(() => [])
    let next = 0
    let open = jobs.length
    const size = Math.min(jobs.length, Math.max(1, availableParallelism() - SPARE))
    const workers = Array.from({ length: size }, () => fork(fileURLToPath(new URL('./worker.ts', import.meta.url))))
    const stop = () => workers.forEach((w) => w.kill())
    for (const worker of workers) {
      const give = () => {
        if (next < jobs.length) worker.send(jobs[next++])
      }
      worker.on('message', ({ id, seasons }: { id: number; seasons: Season[] }) => {
        const { at, who } = jobs[id]
        seasons.forEach((season, k) => (out[who][at + k] = season))
        if (--open) return give()
        stop()
        resolve(out)
      })
      worker.on('exit', (code) => {
        if (!open || code === null) return
        stop()
        reject(new Error(`a sim process stopped early (exit code ${code})`))
      })
      give()
    }
  })
