import { SPRITE_PALETTE } from './sprite-palette'
import { SPRITES } from './sprites'
import { $unsafeHtml, type Fragment } from '@grainular/nord'

const spriteCache = new Map<string, string>()

/** 12×12 pixel sprite as inline SVG. Sprites are static, trusted strings. */
export const sprite = (name: string, size = 48, accent = 'var(--text)'): Fragment => {
  const key = `${name}|${size}|${accent}`
  let svg = spriteCache.get(key)
  if (!svg) {
    const rows = SPRITES[name] ?? SPRITES.Engine
    let rects = ''
    rows.forEach((row, y) => {
      let x = 0
      while (x < row.length) {
        const c = row[x]
        if (c === '.') { x++; continue }
        let n = 1
        while (row[x + n] === c) n++
        rects += `<rect x="${x}" y="${y}" width="${n}" height="1" fill="${c === 'a' ? accent : SPRITE_PALETTE[c]}"/>`
        x += n
      }
    })
    svg = `<svg class="sprite" width="${size}" height="${size}" viewBox="0 0 12 12" shape-rendering="crispEdges" aria-hidden="true">${rects}</svg>`
    spriteCache.set(key, svg)
  }
  return $unsafeHtml(svg)
}
