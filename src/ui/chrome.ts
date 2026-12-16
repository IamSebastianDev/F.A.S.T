import { html, on, type Fragment } from '@grainular/nord'
import { sfx } from '../fx/sfx'
import { archiveOpen, muted, run } from '../state'
import { pick } from './h'

/** Persistent top strip: wordmark, screen-specific centre, bank and system buttons. */
export function TopBar(center: Fragment | string) {
  const money = pick(run, (r) => r?.money ?? 0)
  return html`
    <header class="topbar">
      <div class="wordmark">F.A.S.T.</div>
      <div class="topbar-mid">${center}</div>
      <div class="bank"><small>BANK</small><b>$${money}</b></div>
      <div class="sys">
        <button class="btn sm ghost" ${on('click', () => { sfx.click(); archiveOpen.set(true) })}>ARCHIVE</button>
        <button class="btn sm ghost" ${on('click', () => muted.set(sfx.toggleMute()))}>${pick(muted, (m) => (m ? 'SOUND OFF' : 'SOUND ON'))}</button>
        <button class="btn sm ghost" ${on('click', () => { if (confirm('Abandon this season?')) run.set(null) })}>QUIT</button>
      </div>
    </header>
  `
}
