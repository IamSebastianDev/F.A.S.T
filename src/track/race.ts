// One session on track: its state, and the sequence that plays out when a card is played.
import { createRace } from './create-race'

export type Race = ReturnType<typeof createRace>
