import defectsJson from '../../content/defects.json'
import { type Trait } from './trait'

type DefectDef = {
  id: string
  name: string
  trait: Trait
  counter: string
}

export const DEFECTS = defectsJson as unknown as DefectDef[]
