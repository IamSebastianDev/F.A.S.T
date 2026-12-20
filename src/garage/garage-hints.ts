import { type Hint } from '../input/hint'

export const GARAGE_HINTS: Hint[] = [
  { controls: ['confirm'], text: 'Buy / inspect / tune' },
  { controls: ['remove'], text: 'Sell' },
  { controls: ['previous', 'next'], text: 'Move part' },
  { controls: ['special'], text: 'Restock' },
]
