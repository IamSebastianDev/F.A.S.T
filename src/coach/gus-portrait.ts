import { SPRITE_PALETTE } from '../ui/sprite-palette'

// 16×16. Cap, shades, headset with a mic, moustache.
const SHUT = [
  '................',
  '....yyyyyyyy....',
  '...yyyyyyyyyy...',
  '..yyyywwyyyyyy..',
  '.dyyyyyyyyyyyyyy',
  '.ddffffffffffd..',
  '.ddddwddfdwddd..',
  '.ddfdddffdddfd..',
  '..dfffffoffffd..',
  '..bfssssssssf...',
  '..bbssssssssf...',
  '...fffffffff....',
  '....ffffff......',
  '..rrrrwwrrrr....',
  '.rrrrrrwwrrrrr..',
  '.rrrrrrrrrrrrr..',
]
const MOUTH_ROW = 10
const OPEN = SHUT.map((row, y) => (y === MOUTH_ROW ? '..bbsssddsssf...' : row))

const frame = (rows: string[], cls: string) => {
  const rects = rows
    .flatMap((row, y) => [...row].map((c, x) => (c === '.' ? '' : `<rect x="${x}" y="${y}" width="1" height="1" fill="${SPRITE_PALETTE[c]}"/>`)))
    .join('')
  return `<svg class="sprite ${cls}" width="80" height="80" viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true">${rects}</svg>`
}

/** Gus as two stacked frames, mouth shut and mouth open. The open one blinks while he talks. Static, trusted markup. */
export const GUS_PORTRAIT = frame(SHUT, 'gus-shut') + frame(OPEN, 'gus-open')
