import { type Payload } from './payload'

type Zone = { accepts: (p: Payload) => boolean; drop: (p: Payload) => void }

export const zones = new Map<Element, Zone>()

export const zoneAt = (x: number, y: number, payload: Payload): Element | null => {
  for (const el of document.elementsFromPoint(x, y)) {
    let node: Element | null = el
    while (node) {
      const z = zones.get(node)
      if (z?.accepts(payload)) return node
      node = node.parentElement
    }
  }
  return null
}
