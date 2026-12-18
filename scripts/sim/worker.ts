// One process of the sim: plays the seasons it is sent, one batch at a time.
import { playSeason, type Player } from './play-season'

export type Job = { id: number; seeds: number[]; player: Player }

process.on('message', ({ id, seeds, player }: Job) => {
  process.send!({ id, seasons: seeds.map((seed) => playSeason(seed, player)) })
})
