import { type Weather } from '../defs/weather-type'
import { type SessionKind } from '../session/session-kind'
import { kindOf } from './kind-of'
import { type Run } from './run'

export const weatherOf = (run: Run, kind: SessionKind = kindOf(run)): Weather[] => run.schedule[run.weekend - 1].weather[kind]
