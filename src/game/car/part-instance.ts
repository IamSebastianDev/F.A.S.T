/** A part as bought: its definition, a hidden defect it may carry, and the modifier it came with or was tuned with. */
export type PartInstance = { uid: string; defId: string; defect: string | null; defectKnown: boolean; mod: string | null }
