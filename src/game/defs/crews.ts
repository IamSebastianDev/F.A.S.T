import crewJson from '../../content/crew.json'
import { type CrewDef } from './crew-def'

export const CREWS = crewJson as unknown as CrewDef[]
