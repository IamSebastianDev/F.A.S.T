import defectsJson from '../../content/defects.json'
import { byId } from './by-id'
import { type Trait } from './traits'

export type DefectDef = {
  id: string
  name: string
  trait: Trait
  counter: string
}

export const DEFECTS = defectsJson as unknown as DefectDef[]

export const DEFECT = byId(DEFECTS)
