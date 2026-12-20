/** What a crew member counts from the day they are hired, and what sets the count back to nothing. */
export type Stack = { on: StackEvent; until?: 'miss' }

type StackEvent = 'fit' | 'flawless' | 'section' | 'sell' | 'race'
