import cardsJson from '../../content/cards.json'
import { type CardDef } from './card-def'

export const CARDS = cardsJson as unknown as CardDef[]
