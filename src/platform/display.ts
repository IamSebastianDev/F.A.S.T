// The game window. In the desktop app it is a real window that can be resized and made fullscreen;
// in a browser only fullscreen is possible, and only straight after a click.

/** Whether the settings are changing the window's mode right now, and when they last finished doing so. */
export const display = { applying: false, lastApplied: 0 }
