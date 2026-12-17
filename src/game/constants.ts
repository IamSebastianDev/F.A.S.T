import rulesJson from '../content/rules.json'
import { type Category, type Rarity } from './defs/parts'
import { type SessionKind } from './session/session'

export const RULES = rulesJson

export const PLAYER_ID = 'you'

export const CATEGORY_COLOR = RULES.categoryColor as Record<Category, string>

export const RARITY_COLOR = RULES.rarityColor as Record<Rarity, string>

export const QUALI_PRIZE = RULES.qualiPrize

export const RACE_PRIZE = RULES.racePrize

export const WEEKENDS = RULES.weekends

export const QUALI_LAPS = RULES.qualiLaps

export const STARTER_DECK = RULES.starterDeck

export const MIN_DECK = RULES.minDeck

export const MAX_DECK = RULES.maxDeck

export const MISS_FACTOR = RULES.missFactor

export const AI = RULES.rivals

export const CREW_SLOTS = RULES.crewSlots

export const SESSIONS: SessionKind[] = ['Q1', 'Q2', 'RACE']
