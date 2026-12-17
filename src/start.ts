import { mount } from '@grainular/nord'
import '@fontsource/jersey-10'
import '@fontsource/jersey-15'
// Shared styles load before any component's own, so a component can override them with a plain class.
import './theme.css'
import './shell/stage.css'
import './ui/panel.css'
import './ui/button.css'
import './ui/dialog.css'
import './ui/drag/drag.css'
import './tiles/tile.css'
import './tiles/card.css'
import './tiles/sec-badge.css'
import './strategy/pile.css'
import { App } from './app.nord'
import { setMusicScene } from './fx/set-music-scene'
import { startMusic } from './fx/start-music'
import { watchAchievements } from './state/watch-achievements'
import { SCENE } from './state/scene'
import { screenKey } from './state/screen-key'
import { screenOf } from './state/screen-of'
import { applyDisplay } from './platform/apply-display'
import { watchFullscreen } from './platform/watch-fullscreen'
import { watchClose } from './platform/watch-close'
import { setSetting } from './set-setting'
import { settings } from './settings'
import { setRumble } from './fx/set-rumble'
import { rumble } from './input/rumble'

setRumble(rumble)
startMusic()
watchClose()
watchAchievements()
screenKey.subscribe((key) => setMusicScene(SCENE[screenOf(key)]))
void applyDisplay(settings().display, true)
watchFullscreen((mode) => {
  if (settings().display !== mode) setSetting('display', mode)
})

mount(App, { to: document.querySelector('#root') })
