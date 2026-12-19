// Tiny chiptune synth + haptics. No assets.
import { buzz } from './buzz'
import { haptics } from './haptics'

let ctx: AudioContext | null = null
let master: GainNode | null = null
let volume = 0.7

function ac(): AudioContext | null {
  if (volume <= 0) return null
  try {
    if (!ctx) { ctx = new AudioContext(); master = ctx.createGain(); master.connect(ctx.destination) }
    master!.gain.value = volume / 0.7
    if (ctx.state === 'suspended') void ctx.resume()
    return ctx
  } catch { return null }
}

function tone(freq: number, dur: number, type: OscillatorType = 'square', vol = 0.05, slide = 0, delay = 0) {
  const a = ac()
  if (!a) return
  const t = a.currentTime + delay
  const o = a.createOscillator()
  const g = a.createGain()
  o.type = type
  o.frequency.setValueAtTime(freq, t)
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t + dur)
  g.gain.setValueAtTime(vol, t)
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur)
  o.connect(g).connect(master!)
  o.start(t)
  o.stop(t + dur + 0.02)
}

function noise(dur: number, vol = 0.05, delay = 0) {
  const a = ac()
  if (!a) return
  const n = Math.floor(a.sampleRate * dur)
  const buf = a.createBuffer(1, n, a.sampleRate)
  const d = buf.getChannelData(0)
  for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n)
  const src = a.createBufferSource()
  const g = a.createGain()
  src.buffer = buf
  g.gain.value = vol
  src.connect(g).connect(master!)
  src.start(a.currentTime + delay)
}

const semi = (n: number) => 2 ** (n / 12)

export const sfx = {
  hover: () => tone(1100, 0.025, 'triangle', 0.025),
  click: () => { tone(420, 0.05, 'square', 0.05, -120); buzz(8) },
  select: () => { tone(620, 0.05, 'square', 0.04, 200); buzz(6) },
  error: () => { tone(140, 0.16, 'sawtooth', 0.06, -40); buzz([20, 40, 20]) },
  buy: () => { [0, 4, 7, 12].forEach((n, i) => tone(523 * semi(n), 0.08, 'square', 0.05, 0, i * 0.05)); buzz(18) },
  sell: () => { [12, 7, 0].forEach((n, i) => tone(392 * semi(n), 0.07, 'triangle', 0.06, 0, i * 0.05)); buzz(10) },
  /** A part being forced to its next level. */
  charge: (risky: boolean) => { tone(110, risky ? 0.65 : 0.18, 'sawtooth', 0.04, risky ? 440 : 160); buzz(risky ? [10, 60, 12, 50, 16, 40, 22] : 8) },
  /** It held: a hammer blow and a chord, higher with every level. */
  upgrade: (level: number) => { noise(0.1, 0.08); tone(130, 0.14, 'square', 0.07, -60); [0, 4, 7, 12].forEach((n, i) => tone(392 * semi(n + level * 2), 0.14, 'square', 0.05, 0, 0.06 + i * 0.05)); buzz([40, 30, 20]) },
  /** It nearly broke: the crack, then relief. */
  saved: () => { noise(0.15, 0.1); tone(320, 0.15, 'sawtooth', 0.06, -160); [0, 5, 9].forEach((n, i) => tone(523 * semi(n), 0.1, 'triangle', 0.05, 0, 0.18 + i * 0.06)); buzz([60, 40, 20]) },
  /** A perk chosen. */
  perk: () => { [0, 7, 12, 16, 19].forEach((n, i) => tone(440 * semi(n), 0.14, 'square', 0.045, 0, i * 0.055)); noise(0.2, 0.03, 0.2); buzz([20, 20, 50]) },
  /** It broke: a crack, and the pieces on the floor. */
  broke: () => { noise(0.45, 0.12); tone(320, 0.5, 'sawtooth', 0.08, -280); [0, 1, 2, 3].forEach((i) => tone(1500 - i * 260, 0.04, 'triangle', 0.04, -300, 0.22 + i * 0.09)); buzz([120, 30, 60, 30, 30]) },
  reroll: () => { noise(0.12, 0.04); tone(300, 0.1, 'square', 0.03, 400); buzz(12) },
  chips: (i: number) => { tone(262 * semi(Math.min(i, 28)), 0.07, 'square', 0.045); buzz(5) },
  mult: (i: number) => { tone(330 * semi(Math.min(i, 28)), 0.1, 'sawtooth', 0.045, 120); buzz(9) },
  xmult: () => { tone(220, 0.22, 'sawtooth', 0.06, 660); noise(0.15, 0.04); buzz([15, 20, 30]) },
  bad: () => { tone(180, 0.14, 'sawtooth', 0.05, -80); buzz(25) },
  info: () => tone(700, 0.05, 'triangle', 0.04),
  tick: () => tone(420, 0.03, 'triangle', 0.025),
  radio: () => { tone(1250, 0.05, 'square', 0.03); setTimeout(() => tone(1650, 0.07, 'square', 0.03), 70) },
  /** An achievement: a rising fanfare with a bright ring on top. */
  trophy: () => { [0, 4, 7, 12].forEach((n, i) => tone(523 * semi(n), 0.12, 'square', 0.05, 0, i * 0.07)); tone(2093, 0.3, 'triangle', 0.04, 0, 0.3); buzz([20, 30, 20, 30, 60]) },
  discover: () => { [0, 7, 12, 19].forEach((n, i) => tone(660 * semi(n), 0.09, 'triangle', 0.06, 0, i * 0.045)); buzz([10, 30, 10]) },
  total: (big: boolean) => {
    const notes = big ? [0, 4, 7, 12, 16] : [0, 7, 12]
    notes.forEach((n, i) => tone(392 * semi(n), 0.14, 'square', 0.05, 0, i * 0.06))
    if (big) noise(0.3, 0.05)
    buzz(big ? [30, 30, 60] : 20)
  },
  go: () => { noise(0.35, 0.06); tone(90, 0.4, 'sawtooth', 0.07, 500); buzz(40) },
  overtake: () => tone(880, 0.08, 'square', 0.04, 300),
  overtaken: () => tone(300, 0.1, 'square', 0.04, -150),
  coin: (i: number) => { tone(988 * semi(i % 5), 0.05, 'square', 0.04); tone(1319 * semi(i % 5), 0.09, 'square', 0.04, 0, 0.05); buzz(6) },
  win: () => { [0, 4, 7, 12, 7, 12, 16, 19].forEach((n, i) => tone(523 * semi(n), 0.16, 'square', 0.05, 0, i * 0.11)); buzz([40, 40, 40, 40, 120]) },
  lose: () => { [7, 5, 3, 0, -5].forEach((n, i) => tone(294 * semi(n), 0.25, 'sawtooth', 0.05, 0, i * 0.18)); buzz(300) },
  configure: (v: number, h: boolean) => { volume = v; haptics.on = h },
}
