import { type Stats } from './stats'

export const blankStats = (): Stats => ({
  sessions: 0, races: 0, wins: 0, podiums: 0, sections: 0, fits: 0, flawlessLaps: 0, breakdowns: 0,
  earned: 0, spent: 0, restocks: 0, partsBought: 0, partsSold: 0, partsUpgraded: 0, partsBroken: 0, partsSaved: 0, cardsBought: 0, crewHired: 0,
  bestSection: null, cards: {}, parts: {}, crew: {},
})
