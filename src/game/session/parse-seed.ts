import { hash } from './hash'

/**
 * A seed from what a player typed: a seed code (up to eight hex digits) is read as one, so shared codes replay;
 * any other text, a word or a name, becomes a seed of its own. Blank gives null.
 */
export const parseSeed = (text: string): number | null => {
  const t = text.trim()
  if (!t) return null
  if (/^[0-9a-f]{1,8}$/i.test(t)) return parseInt(t, 16) >>> 0
  return hash([t.toLowerCase()])
}
