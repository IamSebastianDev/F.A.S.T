import { type Grain } from '@grainular/grains'
import { createDirective, html } from '@grainular/nord'
import { STATS, STAT_SHORT, type StatKey } from '../game/data'

const R = 88 // radius of the "100" ring
const C = 150

const pt = (i: number, v: number): [number, number] => {
  const a = -Math.PI / 2 + (i * Math.PI * 2) / STATS.length
  const r = (Math.max(0, Math.min(v, 420)) / 100) * R
  return [C + Math.cos(a) * r, C + Math.sin(a) * r]
}
const poly = (v: (s: StatKey) => number) => STATS.map((s, i) => pt(i, v(s)).map((n) => n.toFixed(1)).join(',')).join(' ')

/**
 * Six-axis performance diagram, deliberately not clamped to its frame.
 * The SVG is built once and patched in place so the shape can ease between builds.
 */
export function Radar(stats: Grain<Record<StatKey, number>>) {
  const build = createDirective<HTMLElement>((host) => {
    host.innerHTML = `
      <svg viewBox="0 0 300 300" width="280" height="280">
        ${[25, 50, 75, 100].map((v) => `<polygon class="ring ${v === 100 ? 'ring-edge' : ''}" points="${poly(() => v)}"/>`).join('')}
        ${STATS.map((_, i) => { const [x, y] = pt(i, 100); return `<line class="ring" x1="${C}" y1="${C}" x2="${x}" y2="${y}"/>` }).join('')}
        <polygon class="shape"/>
        ${STATS.map(() => '<rect class="dot" width="6" height="6"/>').join('')}
        ${STATS.map((s, i) => { const [x, y] = pt(i, 130); return `<g class="axis"><text class="axis-name" x="${x}" y="${y - 3}" text-anchor="middle">${STAT_SHORT[s]}</text><text class="axis-val" x="${x}" y="${y + 15}" text-anchor="middle"></text></g>` }).join('')}
      </svg>`
    const svg = host.querySelector('svg')!
    const shape = svg.querySelector('.shape')!
    const dots = svg.querySelectorAll('.dot')
    const axes = svg.querySelectorAll('.axis')
    const paint = (st: Record<StatKey, number>) => {
      shape.setAttribute('points', poly((s) => st[s]))
      STATS.forEach((s, i) => {
        const [x, y] = pt(i, st[s])
        dots[i].setAttribute('x', String(x - 3))
        dots[i].setAttribute('y', String(y - 3))
        axes[i].setAttribute('class', st[s] < 0 ? 'axis neg' : st[s] > 100 ? 'axis over' : 'axis')
        axes[i].querySelector('.axis-val')!.textContent = String(Math.round(st[s]))
      })
      const total = STATS.reduce((a, s) => a + Math.max(0, st[s]), 0)
      svg.setAttribute('class', `radar ${total > 620 ? 'absurd' : total > 380 ? 'spicy' : 'sane'}`)
    }
    paint(stats())
    return stats.subscribe(paint)
  })
  return html`<div class="radar-host" ${build}></div>`
}
