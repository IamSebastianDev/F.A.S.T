/**
 * Fullscreen resolutions offered in the desktop app, in screen pixels. All 16:9, like the stage.
 * Only those the screen can hold are listed, and only those big enough to read (see MIN_RESOLUTION_SCALE).
 */
export const RESOLUTIONS = ['1280x720', '1600x900', '1920x1080', '2560x1440', '3200x1800', '3840x2160'] as const

/** `native` fills the screen; otherwise a resolution from RESOLUTIONS. */
export type Resolution = 'native' | (typeof RESOLUTIONS)[number]

/**
 * The smallest a resolution may draw the 1280×720 stage, measured against its layout size.
 * Below this the text gets too small; on a Retina screen that rules out 1280×720 and 1600×900.
 */
export const MIN_RESOLUTION_SCALE = 0.75

/** The window's inner size when the desktop app opens windowed. It can be resized freely from there. */
export const WINDOW_START = { w: 1280, h: 720 }
