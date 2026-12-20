import { type PadType } from './pad-type'

/**
 * The kind of controller from the id the browser gives it: a vendor id (Microsoft 045e, Sony 054c, Nintendo 057e) or
 * a product name. Xbox goes first: its pads call themselves "Xbox Wireless Controller", which would otherwise read as
 * Sony's "Wireless Controller". Anything unknown gets Xbox names too, which match the standard button layout.
 */
export const detectPadType = (id: string): PadType => {
  const name = id.toLowerCase()
  if (/045e|xbox|xinput/.test(name)) return 'xbox'
  if (/054c|playstation|dualsense|dualshock|wireless controller/.test(name)) return 'playstation'
  if (/057e|nintendo|pro controller|joy-con/.test(name)) return 'nintendo'
  return 'xbox'
}
