import { derived, type Grain } from '@grainular/grains'
import { $render, $unsafeHtml, type Fragment } from '@grainular/nord'
import { SPRITES, SPRITE_PALETTE } from './sprites'

/** Like `derived`, but only notifies when the selected value actually changes. */
export const pick = <V, R>(source: Grain<V>, run: (value: V) => R, same: (a: R, b: R) => boolean = Object.is): Grain<R> =>
  Object.assign(() => run(source()), {
    subscribe(subscriber: (value: R) => void) {
      let last = run(source())
      return source.subscribe((value) => {
        const next = run(value)
        if (!same(last, next)) { last = next; subscriber(next) }
      })
    },
  })

export const sameList = (a: readonly unknown[], b: readonly unknown[]) => a.length === b.length && a.every((v, i) => Object.is(v, b[i]))

/** Re-render a small region whenever `source` changes. */
export const region = <V>(source: Grain<V>, render: (value: V) => Fragment): Fragment => $render(derived(source, render))

export const big = (n: number) => Math.round(n).toLocaleString('en-US')

const spriteCache = new Map<string, string>()
/** 12×12 pixel sprite as inline SVG. Sprites are static, trusted strings. */
export function sprite(name: string, size = 48, accent = '#f2f0e6'): Fragment {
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
