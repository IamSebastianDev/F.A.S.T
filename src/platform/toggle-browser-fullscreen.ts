/** Browser fullscreen, which only works in answer to a click or key press. */
export const toggleBrowserFullscreen = () => {
  if (document.fullscreenElement) return void document.exitFullscreen()
  void document.documentElement.requestFullscreen?.().catch(() => {})
}
