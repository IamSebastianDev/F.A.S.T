import { type Run } from './run'

export const carOf = (run: Run) => ({ parts: run.parts, crew: run.crew, money: run.money, perks: run.perks, racePoints: run.racePoints })
