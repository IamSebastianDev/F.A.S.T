import { grain } from '@grainular/grains'
import { html, mounted, on } from '@grainular/nord'
import { CATEGORY_COLOR, CREW, DRIVER, PART, PARTS, PLAYER_ID, RARITY_COLOR, WEEKENDS, describeTrait, traitHint } from '../game/data'
import { K } from '../game/knowledge'
import { type Run } from '../game/run'
import { sfx } from '../fx/sfx'
import { archiveOpen } from '../state'
import { pick, region, sprite } from './h'

// ───────────────────────── Timing sheet + prize money ─────────────────────────
export function Results(r: Run, onContinue: () => void) {
  const s = r.summary!
  const rows = s.lines.length
  const shown = grain(0)
  const done = pick(shown, (n) => n > rows)
  let alive = true

  const next = () => {
    if (!alive || shown() > rows) return
    const n = shown()
    setTimeout(() => {
      if (!alive) return
      shown.set(n + 1)
      if (n < rows) sfx.coin(n)
      else if (s.outcome === 'over') sfx.lose()
      else if (s.outcome === 'champion') sfx.win()
      else sfx.total(s.pos === 0)
      next()
    }, n === 0 ? 500 : 300)
  }
  const proceed = () => { if (done()) { sfx.click(); onContinue() } }
  const lifetime = mounted(() => {
    next()
    const key = (e: KeyboardEvent) => { if (e.code === 'Space' || e.code === 'Enter') { e.preventDefault(); proceed() } }
    window.addEventListener('keydown', key)
    return () => { alive = false; window.removeEventListener('keydown', key) }
  })

  return html`
    <div class="overlay" ${lifetime}>
      <div class="panel sheet">
        <div class="sheet-head">
          <span class="sheet-title">${s.kind === 'RACE' ? 'RACE CLASSIFICATION' : `${s.kind} CLASSIFICATION`}</span>
          <span class="sheet-pos p${s.pos + 1}">P${s.pos + 1}</span>
        </div>
        <div class="sheet-body">
          <div class="sheet-order">
            ${s.order.map((id, i) => html`
              <div class="so-row ${id === PLAYER_ID ? 'you' : ''} ${id === s.eliminated ? 'out' : ''}" style="animation-delay:${i * 50}ms">
                <span class="t-pos">${i + 1}</span>
                <i class="t-color" style="background:${DRIVER[id].color}"></i>
                <span class="so-name">${DRIVER[id].name}</span>
                ${id === s.eliminated ? html`<span class="stamp">OUT</span>` : ''}
              </div>
            `)}
          </div>
          <div class="sheet-cash">
            <div class="label">Prize money</div>
            ${s.lines.map((l, i) => html`
              <div class="cash-row ${pick(shown, (n) => (i < n ? 'in' : ''))}">
                <span>${l.label}</span>
                <b class="${l.amount < 0 ? 'neg' : ''}">${l.amount < 0 ? '−' : '+'}$${Math.abs(l.amount)}</b>
              </div>
            `)}
            <div class="cash-total ${pick(done, (d) => (d ? 'in' : ''))}"><span>Bank</span><b>$${r.money}</b></div>
            ${region(done, (d) => (d ? html`
              ${s.quit.map((id) => html`<div class="note-bad">${CREW[id].name} quit — unpaid.</div>`)}
              ${s.unlocked.map((id) => html`<div class="note-unlock">${sprite('lock', 24)} New technology: <b>${PART[id].name}</b></div>`)}
            ` : html``))}
          </div>
        </div>
        <button class="btn go xl" ${on('click', proceed)}>
          ${s.outcome !== 'continue' ? 'CONTINUE' : s.kind === 'RACE' ? 'NEXT WEEKEND' : 'BACK TO THE GARAGE'}
        </button>
      </div>
    </div>
  `
}

// ───────────────────────── Title / end ─────────────────────────
export function Title(onStart: () => void) {
  const best = K.best()
  return html`
    <div class="screen title-screen">
      <div class="streaks"><i></i><i></i><i></i><i></i><i></i><i></i></div>
      <div class="logo">F.A.S.T.</div>
      <div class="tagline">Build a machine that should not work. Then prove it can win.</div>
      <div class="panel howto">
        <div><b>1</b> Drag parts onto your car. What they really do stays hidden until it happens on track.</div>
        <div><b>2</b> Each lap is <i class="c-base">BASE</i> × <i class="c-boost">BOOST</i>. Bays fire in order, so where you bolt things matters.</div>
        <div><b>3</b> Two qualifying runs to learn the car. Then the race.</div>
        <div><b>4</b> Last place in every race goes home. Be the one who doesn't.</div>
      </div>
      <div class="title-btns">
        <button class="btn go xl" ${on('click', onStart)}>NEW SEASON</button>
        <button class="btn xl ghost" ${on('click', () => { sfx.click(); archiveOpen.set(true) })}>TECH ARCHIVE</button>
      </div>
      ${best > 0 ? html`<div class="best">Best: ${best > WEEKENDS ? 'CHAMPION' : `weekend ${best} of ${WEEKENDS}`}</div>` : ''}
    </div>
  `
}

export function EndScreen(r: Run, won: boolean, onRestart: () => void) {
  return html`
    <div class="screen title-screen">
      <div class="logo ${won ? 'gold' : 'grey'}">${won ? 'CHAMPION' : 'ELIMINATED'}</div>
      <div class="tagline">${won ? 'It should not have worked. It did.' : `Knocked out in weekend ${r.weekend} of ${WEEKENDS}. What you learned about the parts stays learned.`}</div>
      <div class="end-build">
        ${r.parts.map((p) => html`<span class="end-part" style="--c:${CATEGORY_COLOR[PART[p.defId].category]};--r:${RARITY_COLOR[PART[p.defId].rarity]}">${sprite(PART[p.defId].category, 36)}</span>`)}
      </div>
      <div class="title-btns"><button class="btn go xl" ${on('click', onRestart)}>NEW SEASON</button></div>
    </div>
  `
}

// ───────────────────────── Tech archive ─────────────────────────
export function Archive() {
  const knownCount = PARTS.reduce((a, p) => a + p.traits.filter((_, i) => K.knows(p.id, i)).length, 0)
  const total = PARTS.reduce((a, p) => a + p.traits.length, 0)
  const close = () => archiveOpen.set(false)
  return html`
    <div class="overlay" ${on('click', (e) => { if (e.target === e.currentTarget) close() })}>
      <div class="panel archive">
        <div class="sheet-head">
          <span class="sheet-title">TECH ARCHIVE</span>
          <span class="label">${knownCount}/${total} traits understood</span>
          <button class="btn sm ghost" ${on('click', close)}>CLOSE</button>
        </div>
        <div class="arch-grid">
          ${PARTS.map((p) => {
            const locked = !!p.locked && !K.isUnlocked(p.id)
            return html`
              <div class="arch-item ${locked ? 'locked' : ''}" style="--r:${RARITY_COLOR[p.rarity]}">
                <span class="arch-art" style="--c:${locked ? '#262c3b' : CATEGORY_COLOR[p.category]}">${sprite(locked ? 'lock' : p.category, 36)}</span>
                <div>
                  <b>${locked ? '? ? ?' : p.name}</b>
                  ${locked
                    ? html`<small>${p.locked}</small>`
                    : p.traits.map((t, i) => html`<small class="${K.knows(p.id, i) ? '' : 't-unknown'}">${K.knows(p.id, i) ? describeTrait(t) : `??? · ${traitHint(t)}`}</small>`)}
                </div>
              </div>
            `
          })}
        </div>
      </div>
    </div>
  `
}
