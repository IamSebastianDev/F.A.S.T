import { grain } from '@grainular/grains'
import { applySettings } from './apply-settings'
import { store } from './platform/store'
import { SETTINGS_KEY } from './settings-key'
import { type Settings } from './settings-type'

function load(): Settings {
  const base: Settings = {
    volume: 7,
    music: 6,
    haptics: true,
    shake: true,
    reduceMotion: window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false,
    plainFont: false,
    display: 'windowed',
    resolution: 'native',
    scaling: 'sharp',
    hints: true,
    speed: 1,
  }
  try { return { ...base, ...JSON.parse(store.get(SETTINGS_KEY) ?? '{}') } } catch { return base }
}

export const settings = grain<Settings>(load())

applySettings(settings())
