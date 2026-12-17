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
import { startMusic } from './fx/music'
import { applyDisplay } from './platform/display'
import { settings } from './settings'
import { setRumble } from './fx/sfx'
import { rumble } from './input/gamepad'

setRumble(rumble)
startMusic()
void applyDisplay(settings().display, true)

mount(App, { to: document.querySelector('#root') })
