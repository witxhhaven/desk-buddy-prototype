/** Lets non-React code (store actions, toast buttons) navigate. App registers the router's navigate function. */
type NavigateFn = (to: string) => void

let navigator: NavigateFn = (to) => {
  window.location.assign(import.meta.env.BASE_URL.replace(/\/$/, '') + to)
}

/** The current path without the deploy base (e.g. /desk-buddy-prototype on GitHub Pages). */
export function appPathname(): string {
  const base = import.meta.env.BASE_URL.replace(/\/$/, '')
  const p = window.location.pathname
  return base && p.startsWith(base) ? p.slice(base.length) || '/' : p
}

export function setNavigator(fn: NavigateFn) {
  navigator = fn
}

export function navigateTo(to: string) {
  navigator(to)
}
