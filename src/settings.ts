import { grain } from '@grainular/grains'
import { applySettings } from './apply-settings'
import { SETTINGS_KEY } from './settings-key'
import { type Settings } from './settings-type'

function load(): Settings {
  const base: Settings = {
    volume: localStorage.getItem('fast.muted') === '1' ? 0 : 7,
    music: 6,
    haptics: true,
    shake: true,
    reduceMotion: window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false,
    plainFont: false,
    display: 'windowed',
    resolution: 'native',
    scaling: 'sharp',
    hints: true,
    speed: Number(localStorage.getItem('fast.speed')) || 1,
  }
  try { return { ...base, ...JSON.parse(localStorage.getItem(SETTINGS_KEY) ?? '{}') } } catch { return base }
}

export const settings = grain<Settings>(load())

applySettings(settings())
