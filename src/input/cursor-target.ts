import { cursor } from './cursor'

export const cursorTarget = () => (cursor.focusEl?.isConnected ? cursor.focusEl : null)
