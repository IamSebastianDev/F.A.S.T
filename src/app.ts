import { $each, $if, html, mounted } from '@grainular/nord'
import { advance, finishSession, newRun } from './game/run'
import { sfx } from './fx/sfx'
import { archiveOpen, hovered, run, selected, setStage, toasts } from './state'
import { Garage } from './ui/garage'
import { pick, region } from './ui/h'
import { Archive, EndScreen, Results, Title } from './ui/overlays'
import { Session } from './ui/session'

const W = 1280
const H = 720

const start = () => { sfx.go(); run.set(newRun()) }

/** One key per mounted screen; a session keeps its key while its results are showing. */
const screenKey = pick(run, (r) =>
  !r ? 'title'
  : r.stage === 'shop' ? `shop-${r.weekend}-${r.sessionIdx}`
  : r.stage === 'session' || r.stage === 'results' ? `session-${r.weekend}-${r.sessionIdx}`
  : r.stage)

const mood = pick(run, (r) =>
  !r ? 'title' : r.stage === 'over' ? 'over' : r.stage === 'champion' ? 'champion' : r.stage === 'shop' ? 'garage' : 'track')

function screen(key: string) {
  hovered.set(null)
  selected.set(null)
  const r = run()
  if (!r || key === 'title') return Title(start)
  if (key.startsWith('shop')) return Garage(() => { sfx.click(); run.update((x) => (x ? { ...x, stage: 'session' } : x)) })
  if (key.startsWith('session')) return Session((result) => run.update((x) => (x ? finishSession(x, result) : x)))
  return EndScreen(r, key === 'champion', start)
}

export const App = () => {
  const fit = mounted<HTMLElement>((el) => {
    const apply = () => el.style.setProperty('--scale', String(Math.min(window.innerWidth / W, window.innerHeight / H)))
    apply()
    window.addEventListener('resize', apply)
    return () => window.removeEventListener('resize', apply)
  })
  const stage = mounted<HTMLElement>((el) => { setStage(el); return () => {} })

  return html`
    <div class="backdrop mood-${mood}"><div class="grid"></div></div>
    <div class="stage-fit" ${fit}>
      <div class="stage" ${stage}>
        ${region(screenKey, screen)}
        ${$if(pick(run, (r) => r?.stage === 'results')).$then(() => Results(run()!, () => run.update((x) => (x ? advance(x) : x))))}
        ${$if(archiveOpen).$then(() => Archive())}
        <div class="toasts">${$each(toasts).$withKey((t) => t.id).$as((t) => html`<div class="toast">${t.text}</div>`)}</div>
      </div>
    </div>
  `
}
