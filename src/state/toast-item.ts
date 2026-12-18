/** A notice that drops in at the top: an achievement earned, or technology unlocked. */
export type ToastItem = { id: number; kind: 'achievement' | 'unlock'; label: string; title: string; text: string }
