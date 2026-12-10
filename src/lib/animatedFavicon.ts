/**
 * Animated bot favicon. Browsers don't animate SVG favicons (Chrome shows the first frame),
 * so the tab icon is swapped between frames from script: the bot blinks and its antenna wiggles.
 * Filled purple head with white eyes.
 */
// Purple on the published site, grey on the local dev server, so the two tabs are easy to tell apart.
const COLOR = import.meta.env.DEV ? '#6b7280' : '#4f2bd9'

const frame = (eyes: string, antenna: string) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="${COLOR}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">` +
  `<path d="${antenna}"/><rect width="16" height="12" x="4" y="8" rx="2" fill="${COLOR}"/><path d="M2 14h2"/><path d="M20 14h2"/><g stroke="#fff">${eyes}</g></svg>`

const OPEN = '<path d="M15 13v2"/><path d="M9 13v2"/>'
const SHUT = '<path d="M14 14h2"/><path d="M8 14h2"/>'
const UP = 'M12 8V4H8'
const TILT = 'M12 8V4h4'

const url = (svg: string) => `data:image/svg+xml,${encodeURIComponent(svg)}`

// One loop of ~4s: look, antenna flick, look, blink.
const FRAMES: [string, number][] = [
  [url(frame(OPEN, UP)), 1600],
  [url(frame(OPEN, TILT)), 250],
  [url(frame(OPEN, UP)), 250],
  [url(frame(OPEN, TILT)), 250],
  [url(frame(OPEN, UP)), 1400],
  [url(frame(SHUT, UP)), 160],
]

export function startAnimatedFavicon() {
  const link = document.querySelector<HTMLLinkElement>('link[rel="icon"]')
  if (!link) return
  let i = 0
  const step = () => {
    const [href, ms] = FRAMES[i]
    link.href = href
    i = (i + 1) % FRAMES.length
    window.setTimeout(step, ms)
  }
  step()
}
