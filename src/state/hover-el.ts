import { grain } from '@grainular/grains'

/** The element `hovered` describes; set just before it. The tooltip anchors to it. */
export const hoverEl = grain<HTMLElement | null>(null)
