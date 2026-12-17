export type PartInstance = { uid: string; defId: string; defect: string | null; defectKnown: boolean }

export type Car = { parts: PartInstance[]; crew: string[]; money: number }

export type TraitRef = { uid: string; trait: number | 'defect' }
