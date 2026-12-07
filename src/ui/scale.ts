// The site's one scale (tokens.css): a size designed in pixels on her laptop, as it is on this screen. Code that
// sets a size itself (text shrunk to fit a line) goes through here, so it keeps the same proportions as the styles.
export function onThisScreen(designPixels: number): number {
  return designPixels * parseFloat(getComputedStyle(document.documentElement).fontSize) / 16;
}
