import { derived } from '@grainular/grains'
import { html, on, type Fragment } from '@grainular/nord'
import { COMMAND, CREW, DRIVER, PART, PERF, STAT_NAME, WEEKENDS } from '../game/data'
import { CREW_SLOTS, bayStatus, commandSlots, displayStats, interestCap, partSlots, sellValue } from '../game/engine'
import {
  SESSIONS, buyCommand, buyCrew, buyPart, carOf, dropCommand, fireCrew, kindOf, knownIn, movePart, movePartTo, reroll, sellPart, trackOf, weatherOf,
} from '../game/run'
import { sfx } from '../fx/sfx'
import { act, run, selected, type Subject } from '../state'
import { TopBar } from './chrome'
import { drop, type Payload } from './dnd'
import { pick, region, sameList } from './h'
import { Radar } from './radar'
import { CmdTile, CrewTile, EmptyBay, Inspector, PartTile, WxChip } from './tiles'

let landed = ''
const land = (uid: string) => { landed = uid; setTimeout(() => { if (landed === uid) landed = '' }, 400) }

// ── moves (shared by drag-and-drop and the inspector buttons) ──
const buyPartAt = (i: number, at?: number) => {
  const offer = run()?.shop.parts[i]
  if (offer && act((r) => buyPart(r, i, at), sfx.buy)) { land(offer.uid); selected.set(null) }
}
const hire = () => { if (act(buyCrew, sfx.buy)) selected.set(null) }
const buyCmd = (i: number) => { if (act((r) => buyCommand(r, i), sfx.buy)) selected.set(null) }
const sell = (uid: string) => { act((r) => sellPart(r, uid), sfx.sell); selected.set(null) }
const fire = (id: string) => { if (act((r) => fireCrew(r, id), sfx.sell)) selected.set(null) }
const sellCmd = (i: number) => { act((r) => dropCommand(r, i), sfx.sell); selected.set(null) }

const dropOnBay = (i: number) => drop(
  (p) => p.kind === 'shop-part' || p.kind === 'part',
  (p) => {
    if (p.kind === 'shop-part') buyPartAt(p.i, i)
    else if (p.kind === 'part' && act((r) => movePartTo(r, p.uid, i), sfx.select)) land(p.uid)
  },
)

const sellZone = drop(
  (p) => p.kind === 'part' || p.kind === 'crew' || p.kind === 'cmd',
  (p: Payload) => {
    if (p.kind === 'part') sell(p.uid)
    else if (p.kind === 'crew') fire(p.id)
    else if (p.kind === 'cmd') sellCmd(p.i)
  },
)

function actions(s: Subject): Fragment | string {
  const r = run()
  if (!r) return ''
  if (s.kind === 'part' && s.owned) {
    return html`
      <button class="btn sm" ${on('click', () => act((x) => movePart(x, s.part.uid, -1), sfx.select))}>◀ EARLIER</button>
      <button class="btn sm" ${on('click', () => act((x) => movePart(x, s.part.uid, 1), sfx.select))}>LATER ▶</button>
      <button class="btn sm danger" ${on('click', () => sell(s.part.uid))}>SELL $${sellValue(s.part)}</button>
    `
  }
  if (s.kind === 'part') return html`<button class="btn sm go" ${on('click', () => buyPartAt(s.shopIdx!))}>BUY $${PART[s.part.defId].cost}</button>`
  if (s.kind === 'crew') {
    return s.owned
      ? html`<button class="btn sm danger" ${on('click', () => fire(s.id))}>FIRE</button>`
      : html`<button class="btn sm go" ${on('click', hire)}>HIRE $${CREW[s.id].cost}</button>`
  }
  if (s.kind === 'cmd') {
    return s.owned
      ? html`<button class="btn sm danger" ${on('click', () => sellCmd(s.idx))}>SELL $1</button>`
      : html`<button class="btn sm go" ${on('click', () => buyCmd(s.idx))}>BUY $${COMMAND[s.id].cost}</button>`
  }
  return ''
}

export function Garage(onStart: () => void) {
  const r0 = run()!
  const track = trackOf(r0)
  const kind = kindOf(r0)
  const live = () => run() ?? r0

  const carKey = pick(run, (r) => (r ? [r.parts, r.crew, r.shop.parts] : []), sameList)
  const known = derived(carKey, () => knownIn(live()))
  const stats = derived(carKey, () => displayStats(carOf(live()), knownIn(live())))

  const pips = Array.from({ length: WEEKENDS }, (_, i) =>
    html`<i class="pip ${i + 1 < r0.weekend ? 'done' : i + 1 === r0.weekend ? 'now' : ''}"></i>`)

  return html`
    <div class="screen garage-screen">
      ${TopBar(html`
        <div class="pips">${pips}</div>
        <span class="crumb">WEEKEND ${r0.weekend}/${WEEKENDS}${r0.alive.length === 1 ? ' · FINAL' : ''}</span>
        <div class="steps">${SESSIONS.map((k, i) => html`<span class="${i === r0.sessionIdx ? 'now' : i < r0.sessionIdx ? 'done' : ''}">${k}</span>`)}</div>
      `)}

      <aside class="panel briefing">
        <div class="label">Next up · ${kind === 'RACE' ? 'Race' : kind}</div>
        <div class="track-name">${track.name}</div>
        <div class="track-note">${track.note} ${track.laps} race laps.</div>
        <div class="label">What this track rewards</div>
        ${PERF.map((s) => html`
          <div class="demand-row">
            <span>${STAT_NAME[s]}</span>
            <div class="demand-bar"><i style="width:${(track.weights[s] / 2) * 100}%"></i></div>
            <b>×${track.weights[s]}</b>
          </div>
        `)}
        <div class="label gap">Forecast</div>
        ${SESSIONS.map((k, i) => html`
          <div class="fc-row ${i === r0.sessionIdx ? 'now' : i < r0.sessionIdx ? 'done' : ''}">
            <b>${k}</b>
            <div class="fc-icons">${weatherOf(r0, k).map((w) => WxChip(w))}</div>
          </div>
        `)}
        <div class="label gap">Still in the hunt</div>
        <div class="rivals">${r0.alive.map((id) => html`<span class="rival" style="--c:${DRIVER[id].color}">${DRIVER[id].code}</span>`)}</div>
        <div class="interest">${region(pick(run, (r) => (r ? Math.min(interestCap(r.crew), Math.floor(r.money / 5)) : 0)), (n) => html`+$${n} interest after this session`)}</div>
        <button class="btn go xl" ${on('click', onStart)}>${kind === 'RACE' ? 'LIGHTS OUT' : `ROLL OUT · ${kind}`}</button>
      </aside>

      <section class="panel machine">
        <div class="machine-top">
          <div class="bays-wrap">
            <div class="label">Bays <small>order matters · fire 1 → ${region(pick(run, (r) => partSlots(r?.crew ?? [])), (n) => html`${n}`)}</small></div>
            ${region(pick(run, (r) => (r ? [r.parts, r.crew] : []), sameList), () => {
              const r = live()
              const k = knownIn(r)
              const slots = partSlots(r.crew)
              return html`
                <div class="bays">
                  ${Array.from({ length: slots }, (_, i) => {
                    const p = r.parts[i]
                    return html`<div class="bay ${p && p.uid === landed ? 'landed' : ''}" ${dropOnBay(i)}>
                      ${p
                        ? PartTile({ part: p, known: k, bay: i + 1, order: bayStatus(carOf(r), i, k), subject: { kind: 'part', part: p, owned: true }, payload: { kind: 'part', uid: p.uid } })
                        : EmptyBay('EMPTY', i + 1)}
                    </div>`
                  })}
                </div>
              `
            })}
          </div>
          <div class="radar-wrap">
            <div class="label">Performance</div>
            ${Radar(stats)}
          </div>
        </div>
        <div class="machine-bottom">
          <div class="rack" ${drop((p) => p.kind === 'shop-crew', hire)}>
            <div class="label">Pit crew</div>
            ${region(pick(run, (r) => r?.crew ?? []), (crew) => html`
              <div class="row">
                ${crew.map((id) => CrewTile({ id, subject: { kind: 'crew', id, owned: true }, payload: { kind: 'crew', id } }))}
                ${Array.from({ length: CREW_SLOTS - crew.length }, () => EmptyBay('SEAT'))}
              </div>
            `)}
          </div>
          <div class="rack" ${drop((p) => p.kind === 'shop-cmd', (p) => { if (p.kind === 'shop-cmd') buyCmd(p.i) })}>
            <div class="label">Pit board <small>one-use commands</small></div>
            ${region(pick(run, (r) => (r ? [r.commands, r.crew] : []), sameList), () => {
              const r = live()
              return html`
                <div class="row">
                  ${r.commands.map((id, i) => CmdTile({ id, subject: { kind: 'cmd', id, owned: true, idx: i }, payload: { kind: 'cmd', i } }))}
                  ${Array.from({ length: commandSlots(r.crew) - r.commands.length }, () => EmptyBay('CALL'))}
                </div>
              `
            })}
          </div>
        </div>
      </section>

      <section class="side-right">
        <div class="panel market" ${sellZone}>
          <div class="market-head">
            <div class="label">Paddock market</div>
            ${region(pick(run, (r) => r?.shop.reroll ?? 0), (cost) => html`
              <button class="btn sm amber" ${on('click', () => { if (act(reroll, sfx.reroll)) selected.set(null) })}>RESTOCK $${cost}</button>
            `)}
          </div>
          ${region(pick(run, (r) => (r ? [r.shop, r.money, r.crew] : []), sameList), () => {
            const r = live()
            const k = knownIn(r)
            return html`
              <div class="row">
                ${r.shop.parts.map((p, i) => p
                  ? PartTile({ part: p, known: k, price: PART[p.defId].cost, afford: r.money >= PART[p.defId].cost, subject: { kind: 'part', part: p, owned: false, shopIdx: i }, payload: { kind: 'shop-part', i } })
                  : EmptyBay('SOLD'))}
              </div>
              <div class="row">
                ${r.shop.crew
                  ? CrewTile({ id: r.shop.crew, price: CREW[r.shop.crew].cost, afford: r.money >= CREW[r.shop.crew].cost, subject: { kind: 'crew', id: r.shop.crew, owned: false }, payload: { kind: 'shop-crew' } })
                  : EmptyBay('SOLD')}
                ${r.shop.commands.map((id, i) => id
                  ? CmdTile({ id, price: COMMAND[id].cost, afford: r.money >= COMMAND[id].cost, subject: { kind: 'cmd', id, owned: false, idx: i }, payload: { kind: 'shop-cmd', i } })
                  : EmptyBay('SOLD'))}
              </div>
            `
          })}
          <div class="market-hint">Drag onto the car to buy. Drag back here to sell.</div>
          <div class="sell-veil">DROP TO SELL</div>
        </div>
        ${Inspector(known, actions, 'Drag parts onto a bay, or tap anything to inspect it.')}
      </section>
    </div>
  `
}
