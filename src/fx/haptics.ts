/** Whether haptics are on, and how a connected controller rumbles. */
export const haptics: { on: boolean; rumble: (ms: number) => void } = { on: true, rumble: () => {} }
