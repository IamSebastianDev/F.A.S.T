import { token } from '../../ui/token'

/** The circuit is drawn in art pixels of this size and scaled to the screen. */
export const ART_W = 320
export const ART_H = 132

/** Curve points generated between two corners of a track's outline. */
export const PATH_STEPS = 24
/** The outline sits this far down in the picture, leaving room for the section banner. */
export const PATH_OFFSET_Y = 6

export const ROAD_WIDTH = 12
export const KERB_WIDTH = 15
/** The section being driven has a wider, solid kerb that pulses. */
export const LIVE_KERB_WIDTH = 19
/** Canvas colours, from theme.css. */
export const KERB_COLOR = () => token('--amber')
export const ROAD_COLOR = () => token('--road')
export const INK = () => token('--ink')
export const PAPER = () => token('--text')
export const MARKER = () => token('--amber')

/** How fast a car closes on its target each frame, and when it counts as moving. */
export const CAR_EASE = 0.09
export const CAR_MOVING = 0.0015
export const CAR_ARRIVED = 0.0005
/** How far ahead on the path a car looks to find its heading. */
export const HEADING_LOOKAHEAD = 0.006

/** Headings a car sprite is pre-turned to. */
export const CAR_HEADINGS = 24
