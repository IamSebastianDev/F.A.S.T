import { MIN_RESOLUTION_SCALE } from './min-resolution-scale'
import { RESOLUTIONS } from './resolutions'
import { STAGE } from '../ui/stage'
import { dimensions } from './dimensions'
import { type Screen } from './screen'

/** The fullscreen resolutions this screen can show, smallest first. Native is always offered as well. */
export const resolutionsFor = (screen: Screen) =>
  RESOLUTIONS.filter((res) => {
    const [w, h] = dimensions(res)
    return w <= screen.width && h <= screen.height && w / screen.ratio / STAGE.W >= MIN_RESOLUTION_SCALE
  })
