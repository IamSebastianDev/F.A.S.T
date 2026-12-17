import partsJson from '../../content/parts.json'
import { type PartDef } from './part-def'

export const PARTS = partsJson as unknown as PartDef[]
