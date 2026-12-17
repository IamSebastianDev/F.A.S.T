import { SESSIONS } from '../sessions'
import { type SessionKind } from '../session/session-kind'
import { type Run } from './run'

export const kindOf = (run: Run): SessionKind => SESSIONS[run.sessionIdx]
