import { coachWaiting } from '../coach/coach-waiting'
import { archiveOpen } from './archive-open'
import { menuOpen } from './menu-open'
import { settingsOpen } from './settings-open'
import { strategyView } from './strategy-view'

/** True while an overlay should swallow game keys. */
export const modalOpen = () => archiveOpen() || settingsOpen() || menuOpen() || !!strategyView() || coachWaiting()
