import { type SectionType } from './section-type'
import { CARD } from './card'

export const cardFits = (id: string, section: SectionType) => CARD[id].fits === 'any' || (CARD[id].fits as SectionType[]).includes(section)
