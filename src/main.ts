import { mount } from '@grainular/nord'
import '@fontsource/jersey-10'
import '@fontsource/jersey-15'
import './styles.css'
import { App } from './app'

mount(App, { to: document.querySelector('#root') })
