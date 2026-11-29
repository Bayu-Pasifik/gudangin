/** Reads a colour token so three.js and CSS share one palette. */
export function cssColor(token: `--${string}`): string {
  return getComputedStyle(document.documentElement).getPropertyValue(token).trim();
}
