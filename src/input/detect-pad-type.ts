import { type padType } from './pad-type'

type PadType = ReturnType<typeof padType>

/**
 * The kind of controller from the id the browser gives it: a vendor id (Sony 054c, Nintendo 057e) or a product
 * name. Anything else, Xbox and unknown pads alike, uses Xbox labels, which match the standard button layout.
 */
export const detectPadType = (id: string): PadType => {
  const name = id.toLowerCase()
  if (/054c|playstation|dualsense|dualshock|wireless controller/.test(name)) return 'playstation'
  if (/057e|nintendo|pro controller|joy-con/.test(name)) return 'nintendo'
  return 'xbox'
}
