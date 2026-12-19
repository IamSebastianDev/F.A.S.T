import { cardFits } from '../defs/card-fits'
import { PERK } from '../defs/perk'
import { type SectionType } from '../defs/section-type'
import { type Weather } from '../defs/weather-type'

/** Whether a card fits a section for the player: by its own symbols, or because a perk makes every card fit in this weather. */
export const cardSuits = (perks: string[], id: string, section: SectionType, weather: Weather) =>
  cardFits(id, section) || perks.some((p) => PERK[p].fitsIn?.includes(weather))
