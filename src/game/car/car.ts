/** A part as bought: its definition, a hidden defect it may carry, and a modifier it may come with. */
export type PartInstance = { uid: string; defId: string; defect: string | null; defectKnown: boolean; mod: string | null }

export type Car = { parts: PartInstance[]; crew: string[]; money: number }

export type TraitRef = { uid: string; trait: number | 'defect' }
