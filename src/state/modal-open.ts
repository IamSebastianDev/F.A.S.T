import { coachWaiting } from '../coach/coach-waiting'
import { archiveOpen } from './archive-open'
import { careerSetup } from './career-setup'
import { menuOpen } from './menu-open'
import { seasonSetupOpen } from './season-setup-open'
import { settingsOpen } from './settings-open'
import { statsOpen } from './stats-open'
import { strategyView } from './strategy-view'

/** True while an overlay should swallow game keys. */
export const modalOpen = () => archiveOpen() || statsOpen() || careerSetup() != null || seasonSetupOpen() || settingsOpen() || menuOpen() || !!strategyView() || coachWaiting()
