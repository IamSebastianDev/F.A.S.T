import { combined, type Grain } from '@grainular/grains'
import { html, on, type Fragment, type Subscribable } from '@grainular/nord'
import {
  CATEGORY_COLOR, COMMAND, CREW, DEFECT, PART, RARITY_COLOR, WEATHER, describeTrait, traitHint, type Trait, type Weather,
} from '../game/data'
import { sellValue, type PartInstance, type TraitRef } from '../game/engine'
import { sfx } from '../fx/sfx'
import { hovered, selected, subjectKey, type Subject } from '../state'
import { drag, dragging, type Payload } from './dnd'
import { pick, region, sprite } from './h'

type Known = (ref: TraitRef) => boolean

interface TileOpts {
  subject: Subject
  payload?: Payload
  onTap?: () => void
  canDrag?: () => boolean
  /** Extra reactive classes (firing, dimmed, armed…). */
  state?: Subscribable<string> | string
  /** Floating score pop, rendered above the tile. */
  pop?: Fragment
  small?: boolean
}

const enter = (subject: Subject) => on('pointerenter', () => { if (!dragging()) { hovered.set(subject); sfx.hover() } })
const leave = (subject: Subject) => on('pointerleave', () => { if (hovered() === subject) hovered.set(null) })

function shell(o: TileOpts, cls: string, icon: Fragment, color: string, name: string, extra: Fragment | string = '') {
  const key = subjectKey(o.subject)
  const sel = pick(selected, (s) => (subjectKey(s) === key ? 'sel' : ''))
  const tap = o.onTap ?? (() => { sfx.select(); selected.set(subjectKey(selected()) === key ? null : o.subject) })
  const grab = o.payload ? drag(o.payload, tap, o.canDrag) : on('click', tap)
  return html`
    <div class="tile ${cls} ${o.small ? 'small' : ''} ${sel} ${o.state ?? ''}" ${grab} ${enter(o.subject)} ${leave(o.subject)}>
      <div class="tile-icon" style="--c:${color}">${icon}</div>
      <div class="tile-name">${name}</div>
      ${extra} ${o.pop ?? ''}
    </div>
  `
}

const priceTag = (price: number | undefined, afford: boolean) =>
  price == null ? '' : html`<span class="tag ${afford ? '' : 'broke'}">$${price}</span>`

export function PartTile(o: TileOpts & { part: PartInstance; known: Known; price?: number; afford?: boolean; bay?: number; order?: 'on' | 'off' | null }) {
  const def = PART[o.part.defId]
  const unknown = def.traits.filter((_, i) => !o.known({ uid: o.part.uid, trait: i })).length
  const defect = !!o.part.defect && o.known({ uid: o.part.uid, trait: 'defect' })
  return shell(
    o, `part r-${def.rarity}`, sprite(def.category, o.small ? 36 : 44), CATEGORY_COLOR[def.category], def.name,
    html`
      ${priceTag(o.price, o.afford ?? true)}
      ${o.bay != null ? html`<span class="bay-no">${o.bay}</span>` : ''}
      ${o.order ? html`<span class="order order-${o.order}">${o.order === 'on' ? 'IN PLACE' : 'WRONG BAY'}</span>` : ''}
      ${unknown ? html`<span class="mark mark-q">${'?'.repeat(Math.min(unknown, 3))}</span>` : ''}
      ${defect ? html`<span class="mark mark-defect">!</span>` : ''}
    `,
  )
}

export function CrewTile(o: TileOpts & { id: string; price?: number; afford?: boolean }) {
  const c = CREW[o.id]
  return shell(o, 'crew', sprite('crew', o.small ? 36 : 44, c.hue), '#262c3b', c.name, priceTag(o.price, o.afford ?? true))
}

export function CmdTile(o: TileOpts & { id: string; price?: number; afford?: boolean }) {
  const c = COMMAND[o.id]
  return shell(o, 'cmd', sprite(c.id, o.small ? 36 : 44, '#0d0f14'), c.color, c.name, priceTag(o.price, o.afford ?? true))
}

export const EmptyBay = (label: string, no?: number, small = false) =>
  html`<div class="bay-empty ${small ? 'small' : ''}">${no != null ? html`<span class="bay-no">${no}</span>` : ''}${label}</div>`

export function WxChip(weather: Weather, state: Subscribable<string> | string = '', lap?: number) {
  const w = WEATHER[weather]
  const subject: Subject = { kind: 'weather', weather }
  return html`
    <div class="wx ${state}" style="--wx:${w.color}" ${enter(subject)} ${leave(subject)}>
      ${sprite(weather, 24)} ${lap != null ? html`<span class="wx-lap">L${lap}</span>` : ''}
    </div>
  `
}

// ───────────────────────── Inspector ─────────────────────────
function traitClass(t: Trait) {
  const e = t.effect
  if (e.kind === 'mult' || e.kind === 'xmult' || e.kind === 'amp') return e.amount < 0 ? 't-bad' : 't-boost'
  if (e.kind === 'money') return e.amount < 0 ? 't-bad' : 't-money'
  if (e.kind === 'stat') return e.amount < 0 ? 't-bad' : 't-base'
  if (e.kind === 'wear') return 't-bad'
  return ''
}

function describe(s: Subject, known: Known): Fragment {
  if (s.kind === 'weather') {
    const w = WEATHER[s.weather]
    return html`<div class="in-title" style="color:${w.color}">${w.name}</div><div class="in-sub">Track condition</div><div class="in-line">${w.rule}</div>`
  }
  if (s.kind === 'crew') {
    const c = CREW[s.id]
    return html`
      <div class="in-title">${c.name}</div>
      <div class="in-sub">Crew · ${c.role}</div>
      <div class="in-line">${c.text}</div>
      <div class="in-note">${s.owned ? '' : `Hire for $${c.cost} · `}Salary $${c.salary} after every race</div>
    `
  }
  if (s.kind === 'cmd') {
    const c = COMMAND[s.id]
    return html`
      <div class="in-title">${c.name}</div>
      <div class="in-sub">Command · one use</div>
      <div class="in-line">${c.text}</div>
      <div class="in-note">${s.owned ? 'Sells for $1' : `Costs $${c.cost}`}</div>
    `
  }
  const p = s.part
  const def = PART[p.defId]
  const defect = p.defect ? DEFECT[p.defect] : null
  const defectShown = defect && known({ uid: p.uid, trait: 'defect' })
  return html`
    <div class="in-title">${def.name}</div>
    <div class="in-sub"><span style="color:${RARITY_COLOR[def.rarity]}">${def.rarity}</span> · ${def.category}</div>
    ${def.traits.map((t, i) =>
      known({ uid: p.uid, trait: i })
        ? html`<div class="in-line ${traitClass(t)}">${describeTrait(t)}</div>`
        : html`<div class="in-line t-unknown">??? <small>· affects ${traitHint(t)}</small></div>`,
    )}
    ${defectShown
      ? html`<div class="in-defect"><b>Defect · ${defect.name}</b>${describeTrait(defect.trait)}<small>${defect.counter}</small></div>`
      : html`<div class="in-note">${s.owned ? 'No defect found… yet.' : 'This install may hide a defect.'}</div>`}
    <div class="in-note">${s.owned ? `Sells for $${sellValue(p)}` : `Costs $${def.cost}`}</div>
  `
}

/**
 * Fixed detail panel: shows what the pointer is over, otherwise the tapped item.
 * `actions` renders buttons for the tapped item (not for hover, so they stay clickable).
 */
export function Inspector(known: Grain<Known>, actions?: (s: Subject) => Fragment | string, idle = 'Hover or tap anything to inspect it.') {
  const focus = pick(combined([hovered, selected, known]), ([h, s, k]) => [h ?? s, !h || subjectKey(h) === subjectKey(s) ? s : null, k] as const, (a, b) =>
    a[0] === b[0] && a[1] === b[1] && a[2] === b[2])
  return html`
    <div class="panel inspector">
      <div class="label">Inspector</div>
      ${region(focus, ([shown, tapped, k]) =>
        shown
          ? html`<div class="in-body">${describe(shown, k)}</div>${tapped && actions ? html`<div class="in-actions">${actions(tapped)}</div>` : ''}`
          : html`<div class="in-idle">${idle}</div>`,
      )}
    </div>
  `
}
