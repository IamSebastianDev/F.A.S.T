import { combined, derived, grain } from '@grainular/grains'
import { $each, createDirective, html, mounted, on } from '@grainular/nord'
import { COMMAND, CREW, DRIVER, PART, PLAYER_ID, STAT_NAME, WEATHER, WEEKENDS, type Weather } from '../game/data'
import {
  aiChoose, bayStatus, createSession, isWeatherproof, orderOf, resolveLap,
  type LapResult, type Session as SessionState, type Step, type Tone,
} from '../game/engine'
import { carOf, discover, kindOf, knownIn, trackOf, weatherOf, type SessionResult } from '../game/run'
import { buzz, sfx } from '../fx/sfx'
import { run, shake } from '../state'
import { TopBar } from './chrome'
import { drop } from './dnd'
import { big, pick, region, sprite } from './h'
import { CmdTile, CrewTile, Inspector, PartTile, WxChip } from './tiles'
import { TrackView, type CarDot } from './track'

type Phase = 'choose' | 'scoring' | 'settle' | 'done'
interface FeedRow { id: number; who: string; label: string; gain: string; tone: Tone | 'total'; fresh: boolean }
const ORD = ['1st', '2nd', '3rd', '4th', '5th', '6th', '7th', '8th']
const ROW = 38

function gaps(s: SessionState, lapsDone: number): Record<string, number> {
  const lead = Math.max(...s.entrants.map((e) => e.total))
  const ref = Math.max(s.refPace, lapsDone > 0 ? lead / lapsDone : 0) * 1.5
  const order = orderOf(s)
  return Object.fromEntries(s.entrants.map((e) => [e.id, Math.min(1, (lead - e.total) / ref) * 0.42 + order.indexOf(e.id) * 0.014]))
}

export function Session(onFinish: (r: SessionResult) => void) {
  const r0 = run()!
  const kind = kindOf(r0)
  const track = trackOf(r0)
  const weather = weatherOf(r0)
  const race = kind === 'RACE'
  const live = () => run() ?? r0

  // ── state ──
  let alive = true
  let feedId = 0
  const s = grain(createSession(kind, weather, r0.alive, r0.lastOrder, r0.refPace))
  const ai = grain<Record<string, string | null>>(race ? aiChoose(s()) : {})
  const phase = grain<Phase>('choose')
  const hand = grain<string[]>(race ? r0.commands : [])
  const armed = grain<number | null>(null)
  const res = grain<LapResult | null>(null)
  const step = grain<{ i: number; step: Step; fresh: boolean } | null>(null)
  const progress = grain(0)
  const prevOrder = grain<string[] | null>(null)
  const lapShown = grain(1)
  const readout = grain({ base: 0, boost: 1, total: false })
  const pace = grain(0)
  const condition = grain<{ value: number; wear: number | null }>({ value: 100, wear: null })
  const feed = grain<FeedRow[]>([])
  const speed = grain(Number(localStorage.getItem('fast.speed')) || 1)

  const wait = (ms: number) => new Promise<void>((done) => setTimeout(done, ms))
  const wx = (): Weather => weather[lapShown() - 1]
  const myPos = () => orderOf(s()).indexOf(PLAYER_ID)

  function countTo(target: number, ms: number) {
    const from = pace()
    const t0 = performance.now()
    const tick = (now: number) => {
      if (!alive) return
      const f = Math.min(1, (now - t0) / ms)
      pace.set(Math.round(from + (target - from) * (1 - (1 - f) ** 3)))
      if (f < 1) requestAnimationFrame(tick)
    }
    requestAnimationFrame(tick)
  }

  function who(st: Step): string {
    const t = st.target
    if (t.kind === 'stat') return STAT_NAME[t.stat]
    if (t.kind === 'part') { const p = live().parts.find((x) => x.uid === t.uid); return p ? PART[p.defId].name : 'Part' }
    if (t.kind === 'crew') return CREW[t.id].name
    if (t.kind === 'command') return armed() != null ? COMMAND[hand()[armed()!]].name : 'Command'
    return 'Car condition'
  }

  // ── one lap, beat by beat ──
  async function go() {
    if (phase() !== 'choose' || !alive) return
    const cmd = armed() != null ? hand()[armed()!] : null
    const known = knownIn(live())
    const r = resolveLap(s(), carOf(live()), track, r0.weekend, cmd, ai())
    const steps = r.score.steps
    const fresh = new Set<number>()
    const seen = new Set<string>()
    steps.forEach((st, i) => {
      if (!st.ref) return
      const k = `${st.ref.uid}:${st.ref.trait}`
      if (!known(st.ref) && !seen.has(k)) fresh.add(i)
      seen.add(k)
    })

    sfx.go()
    res.set(r)
    feed.set([])
    readout.set({ base: 0, boost: 1, total: false })
    pace.set(0)
    condition.set({ value: r.score.conditionBefore, wear: null })
    phase.set('scoring')
    await wait(650 / speed())

    let prevBase = 0
    for (let i = 0; i < steps.length; i++) {
      if (!alive) return
      const st = steps[i]
      const isFresh = fresh.has(i)
      progress.set((i + 1) / (steps.length + 1))
      step.set({ i, step: st, fresh: isFresh })
      readout.set({ base: st.chips, boost: st.mult, total: false })
      const gain = st.chips - prevBase
      prevBase = st.chips
      feed.update((f) => [...f, {
        id: feedId++, who: who(st), tone: st.tone, fresh: isFresh,
        label: st.target.kind === 'stat' ? `${st.label}` : st.label,
        gain: st.tone === 'chips' || (st.tone === 'bad' && gain !== 0) ? `${gain >= 0 ? '+' : '−'}${Math.abs(Math.round(gain))}` : '',
      }])
      if (isFresh && st.ref) { sfx.discover(); run.update((x) => (x ? discover(x, st.ref!) : x)) }
      else if (st.tone === 'chips') sfx.chips(i)
      else if (st.tone === 'mult') sfx.mult(i)
      else if (st.tone === 'xmult') { sfx.xmult(); shake() }
      else if (st.tone === 'bad') sfx.bad()
      else sfx.info()
      await wait((isFresh ? 860 : 330) / speed())
    }
    if (!alive) return

    // The lap time drops.
    step.set(null)
    progress.set(1)
    const strong = r.score.pace >= Math.max(...r.session.entrants.filter((e) => e.id !== PLAYER_ID).map((e) => e.last))
    readout.set({ base: r.score.chips, boost: r.score.mult, total: true })
    countTo(r.score.pace, 600 / speed())
    condition.set({ value: r.score.conditionAfter, wear: r.score.wear })
    feed.update((f) => [...f, { id: feedId++, who: 'LAP PACE', label: `${big(r.score.chips)} × ${r.score.mult}`, gain: big(r.score.pace), tone: 'total', fresh: false }])
    sfx.total(strong)
    shake(strong)
    await wait(1500 / Math.sqrt(speed()))
    if (!alive) return

    // The order shuffles.
    const before = myPos()
    prevOrder.set(orderOf(s()))
    s.set(r.session)
    progress.set(0)
    phase.set('settle')
    const after = myPos()
    if (after < before) sfx.overtake()
    else if (after > before) sfx.overtaken()
    if (r.blockedBy) buzz(60)
    await wait(1700 / Math.sqrt(speed()))
    if (!alive) return

    if (armed() != null) { const used = armed()!; armed.set(null); hand.update((h) => h.filter((_, i) => i !== used)) }
    if (s().lap > s().laps) phase.set('done')
    else {
      lapShown.set(s().lap)
      ai.set(race ? aiChoose(s()) : {})
      condition.update((c) => ({ value: c.value, wear: null }))
      phase.set('choose')
    }
  }

  function finish() {
    if (phase() !== 'done' || live().stage !== 'session') return
    sfx.click()
    const x = s()
    onFinish({ order: orderOf(x), condition: x.condition, hand: hand(), avgLap: x.entrants.reduce((a, e) => a + e.total, 0) / x.entrants.length / x.laps, weather })
  }

  const arm = (i: number | null) => { if (phase() === 'choose') { sfx.select(); armed.set(armed() === i ? null : i) } }

  const lifetime = mounted(() => {
    const key = (e: KeyboardEvent) => {
      if (e.code !== 'Space' && e.code !== 'Enter') return
      e.preventDefault()
      if (phase() === 'choose') void go()
      else finish()
    }
    window.addEventListener('keydown', key)
    return () => { alive = false; window.removeEventListener('keydown', key) }
  })

  // ── track dots ──
  const dots = (): CarDot[] => {
    const cur = s()
    const lapsDone = cur.lap - 1
    const a = gaps(cur, lapsDone)
    const r = res()
    const scoring = phase() === 'scoring' && r
    const b = scoring ? gaps(r.session, lapsDone + 1) : a
    const frac = scoring ? progress() : 0
    return cur.entrants.map((e) => ({ id: e.id, color: DRIVER[e.id].color, target: lapsDone + frac - (a[e.id] + (b[e.id] - a[e.id]) * frac) }))
  }

  // ── reactive bits ──
  const fireOn = (match: (t: Step['target']) => boolean) =>
    pick(step, (x) => (x && match(x.step.target) ? `fire fire-${x.step.tone} fire-${x.i % 2}` : ''))
  const popOn = (match: (t: Step['target']) => boolean) =>
    region(pick(step, (x) => (x && match(x.step.target) ? x : null)), (x) =>
      x ? html`<div class="pop pop-${x.step.tone} ${x.fresh ? 'pop-fresh' : ''}">${x.fresh ? html`<span class="pop-new">DISCOVERED</span>` : ''}${x.step.label}</div>` : html``)

  const known = derived(pick(run, (r) => r?.parts), () => knownIn(live()))
  const view = combined([phase, s, armed, ai, hand])
  const follow = createDirective<HTMLElement>((el) => feed.subscribe(() => requestAnimationFrame(() => { el.scrollTop = el.scrollHeight })))

  const message = () => {
    const pos = myPos()
    const n = orderOf(s()).length
    const p = phase()
    if (p === 'choose') {
      if (!race) return html`${kind === 'Q1' ? 'Shakedown. Watch what your parts actually do.' : 'Grid positions are decided here.'}`
      return html`You call <b>${ORD[pos]}</b>. ${pos > 0 ? `${pos} rival${pos > 1 ? 's' : ''} ahead ${pos > 1 ? 'have' : 'has'} already committed.` : 'Everyone behind is watching you.'}`
    }
    if (p === 'scoring') {
      const proof = isWeatherproof(carOf(live()), armed() != null ? hand()[armed()!] : null)
      return html`<b style="color:${WEATHER[wx()].color}">${WEATHER[wx()].name}</b> · ${proof && wx() !== 'dry' ? 'weatherproof' : WEATHER[wx()].rule}`
    }
    if (p === 'settle') {
      const was = prevOrder()?.indexOf(PLAYER_ID) ?? pos
      const blocker = res()?.blockedBy
      if (blocker) return html`<span class="msg-bad">Blocked by ${DRIVER[blocker].name}'s Defend!</span>`
      if (pos < was) return html`<span class="msg-good">▲ Up to P${pos + 1}</span>`
      if (pos > was) return html`<span class="msg-bad">▼ Down to P${pos + 1}</span>`
      return html`Holding P${pos + 1}.`
    }
    return html`<b>Chequered flag.</b> P${pos + 1} of ${n}.`
  }

  const towerRow = (id: string) => {
    const d = DRIVER[id]
    const you = id === PLAYER_ID
    const idx = pick(s, (x) => orderOf(x).indexOf(id))
    const cls = pick(view, ([, x]) => (race && orderOf(x).indexOf(id) === x.entrants.length - 1 ? 'danger' : ''))
    return html`
      <div class="t-row ${you ? 'you' : ''} ${cls}" style="transform:translateY(${derived(idx, (i) => i * ROW)}px)">
        <span class="t-pos">${derived(idx, (i) => i + 1)}</span>
        <i class="t-color" style="background:${d.color}"></i>
        <span class="t-name">${d.code}</span>
        ${region(view, ([p, x, a, calls, h]) => {
          const order = orderOf(x)
          const i = order.indexOf(id)
          const e = x.entrants.find((n) => n.id === id)!
          const lead = Math.max(...x.entrants.map((n) => n.total))
          const lapsDone = x.lap - 1
          const cmd = you ? (a != null ? h[a] : null) : p === 'choose' ? calls[id] : e.played
          const hidden = race && !you && p === 'choose' && i > order.indexOf(PLAYER_ID)
          const was = prevOrder()?.indexOf(id) ?? i
          return html`
            <span class="t-cmd">${hidden ? html`<em>?</em>` : cmd ? html`<span class="t-chip" style="--c:${COMMAND[cmd].color}">${sprite(cmd, 20, '#0d0f14')}</span>` : ''}</span>
            <span class="t-gap">
              ${(p === 'settle' || p === 'done') && e.last > 0 ? html`<small>+${big(e.last)}</small>` : ''}
              ${i === 0 ? (lapsDone ? big(e.total) : race ? 'POLE' : '') : lapsDone || race ? `−${big(lead - e.total)}` : ''}
            </span>
            ${p === 'settle' && e.blocked ? html`<span class="t-move down">BLOCKED</span>` : p === 'settle' && was !== i ? html`<span class="t-move ${i < was ? 'up' : 'down'}">${i < was ? '▲' : '▼'}${Math.abs(was - i)}</span>` : ''}
          `
        })}
      </div>
    `
  }

  return html`
    <div class="screen session-screen" ${lifetime}>
      ${TopBar(html`
        <span class="session-badge ${kind}">${race ? 'RACE' : kind}</span>
        <span class="crumb">${track.name} · WEEKEND ${r0.weekend}/${WEEKENDS}</span>
        <div class="lap-strip">
          ${weather.map((w, i) => WxChip(w, pick(combined([lapShown, phase]), ([l, p]) => (p === 'done' || i + 1 < l ? 'done' : i + 1 === l ? 'now' : '')), i + 1))}
        </div>
      `)}

      <aside class="panel telemetry">
        <div class="label">Telemetry <small>lap ${lapShown} of ${weather.length}</small></div>
        <div class="feed" ${follow}>
          ${$each(feed).$withKey((f) => f.id).$as((f) => html`
            <div class="feed-row tone-${f.tone} ${f.fresh ? 'fresh' : ''}">
              <span class="feed-who">${f.who}</span>
              <span class="feed-label">${f.fresh ? html`<i>NEW</i> ` : ''}${f.label}</span>
              <b>${f.gain}</b>
            </div>
          `).$empty(() => html`<div class="feed-idle">Every stat, part and call that touches this lap is logged here.</div>`)}
        </div>
        <div class="cond ${pick(condition, (c) => (c.value <= 0 ? 'broken' : c.value < 50 ? 'damaged' : ''))} ${fireOn((t) => t.kind === 'condition')}">
          <div class="label">Condition <b>${derived(condition, (c) => Math.round(c.value))}%</b>
            <i>${derived(condition, (c) => (c.wear != null ? `−${c.wear} wear` : ''))}</i>
          </div>
          <div class="cond-bar"><i style="width:${derived(condition, (c) => c.value)}%"></i><span></span></div>
          <div class="cond-note">${derived(condition, (c) => (c.value <= 0 ? 'BROKEN · ×0.4 Boost' : c.value < 50 ? 'DAMAGED · ×0.75 Boost' : 'Healthy · under 50% costs Boost'))}</div>
        </div>
      </aside>

      <section class="center">
        <div class="track-frame">${TrackView(track, dots, wx)}</div>
        <div class="panel dash">
          <div class="gauges">
            <div class="gauge base"><small>BASE</small><b>${derived(readout, (r) => big(r.base))}</b></div>
            <span class="op">×</span>
            <div class="gauge boost"><small>BOOST</small><b>${derived(readout, (r) => r.boost)}</b></div>
            <span class="op">=</span>
            <div class="gauge lap ${pick(readout, (r) => (r.total ? 'boom' : ''))}"><small>LAP PACE</small><b>${derived(pace, big)}</b></div>
          </div>
          <div class="dash-foot">
            <div class="msg">${region(combined([phase, s]), message)}</div>
            <div class="dash-btns">
              <button class="btn sm ghost" ${on('click', () => { const v = speed() >= 4 ? 1 : speed() * 2; speed.set(v); localStorage.setItem('fast.speed', String(v)); sfx.select() })}>${speed}× SPEED</button>
              ${region(combined([phase, armed, pick(run, (r) => r?.stage)]), ([p, a, stage]) =>
                p === 'choose' ? html`<button class="btn go" ${on('click', () => void go())}>${a != null ? `CALL ${COMMAND[hand()[a]].name.toUpperCase()}` : race ? 'NO CALL · GO' : 'SEND IT'}</button>`
                : p === 'done' && stage === 'session' ? html`<button class="btn go" ${on('click', finish)}>RESULTS</button>`
                : html``)}
            </div>
          </div>
        </div>
      </section>

      <section class="side-right">
        <div class="panel tower">
          <div class="label">${race ? 'Race order' : 'Timing'} ${race ? html`<small class="warn">last place is out</small>` : ''}</div>
          <div class="t-rows" style="height:${r0.alive.length * ROW + ROW}px">${s().entrants.map((e) => towerRow(e.id))}</div>
        </div>
        ${Inspector(known, undefined, 'Hover a part, crew member or weather icon.')}
      </section>

      <section class="panel strip">
        <div class="strip-group grow">
          <div class="label">Bays <small>fire left to right</small></div>
          ${region(pick(run, (r) => r?.parts), () => {
            const r = live()
            const k = knownIn(r)
            return html`
              <div class="row ${r.parts.length > 6 ? 'tight' : ''}">
                ${r.parts.map((p, i) => PartTile({
                  part: p, known: k, small: true, bay: i + 1, order: bayStatus(carOf(r), i, k), subject: { kind: 'part', part: p, owned: true },
                  state: fireOn((t) => t.kind === 'part' && t.uid === p.uid), pop: popOn((t) => t.kind === 'part' && t.uid === p.uid),
                }))}
                ${r.parts.length ? '' : html`<div class="strip-empty">A stock car. Bold.</div>`}
              </div>
            `
          })}
        </div>
        ${r0.crew.length ? html`
          <div class="strip-group">
            <div class="label">Crew</div>
            <div class="row">
              ${r0.crew.map((id) => CrewTile({
                id, small: true, subject: { kind: 'crew', id, owned: true },
                state: fireOn((t) => t.kind === 'crew' && t.id === id), pop: popOn((t) => t.kind === 'crew' && t.id === id),
              }))}
            </div>
          </div>` : ''}
        ${race ? html`
          <div class="strip-group">
            <div class="label">Pit board</div>
            ${region(combined([hand, armed, phase]), ([h, a, p]) => html`
              <div class="row">
                ${h.map((id, i) => ({ id, i })).filter((c) => c.i !== a).map(({ id, i }) => CmdTile({
                  id, small: true, subject: { kind: 'cmd', id, owned: true, idx: i }, payload: { kind: 'hand', i },
                  onTap: () => arm(i), canDrag: () => phase() === 'choose', state: p === 'choose' ? '' : 'dim',
                }))}
                ${h.length - (a != null ? 1 : 0) ? '' : html`<div class="strip-empty sm">No calls left.</div>`}
              </div>
            `)}
          </div>
          <div class="strip-group">
            <div class="label">This lap's call</div>
            <div class="call-slot ${fireOn((t) => t.kind === 'command')}" ${drop((p) => p.kind === 'hand', (p) => { if (p.kind === 'hand' && armed() !== p.i) arm(p.i) })}>
              ${region(combined([hand, armed]), ([h, a]) => a != null
                ? CmdTile({ id: h[a], small: true, subject: { kind: 'cmd', id: h[a], owned: true, idx: a }, onTap: () => arm(a) })
                : html`<div class="call-empty">DRAG A CALL HERE<small>or go without one</small></div>`)}
              ${popOn((t) => t.kind === 'command')}
            </div>
          </div>` : ''}
      </section>
    </div>
  `
}
