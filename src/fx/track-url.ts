import { DESKTOP } from '../platform/desktop'

/**
 * On the Linux desktop the web engine (WebKitGTK) streams media from the app's own addresses unreliably, often
 * silently, so a track is read whole and played from memory there. Everywhere else it streams.
 */
const FROM_MEMORY = DESKTOP && /Linux/.test(navigator.userAgent)

/** Tracks read so far. There are only a few, of a few megabytes each, so they stay. */
const inMemory = new Map<string, Promise<string>>()

const read = async (url: string) => {
  const response = await fetch(url)
  if (!response.ok) throw new Error(`${response.status} for ${url}`)
  return URL.createObjectURL(await response.blob())
}

/** Where to play a track's file from: at once where it streams, or once it has been read. */
export const trackUrl = (file: string): string | Promise<string> => {
  const url = `${import.meta.env.BASE_URL}${file}`
  if (!FROM_MEMORY) return url
  const known = inMemory.get(file)
  if (known) return known
  const reading = read(url)
  inMemory.set(file, reading)
  // One that failed is tried again the next time it comes up.
  reading.catch(() => inMemory.delete(file))
  return reading
}
