/** A part as bought: its definition, a hidden defect it may carry, a modifier it may come with, and the level it has been upgraded to. */
export type PartInstance = { uid: string; defId: string; defect: string | null; defectKnown: boolean; mod: string | null; level: number }
