/** Lets non-React code (store actions, toast buttons) navigate. App registers the router's navigate function. */
type NavigateFn = (to: string) => void

/** The offline HTML export (npm run export) opens from disk, so it routes with the URL hash instead of the path. */
export const HASH_ROUTER = import.meta.env.VITE_ROUTER === 'hash'

let navigator: NavigateFn = (to) => {
  if (HASH_ROUTER) window.location.hash = to
  else window.location.assign(import.meta.env.BASE_URL.replace(/\/$/, '') + to)
}

/** The current in-app location (path and query), without the deploy base or the hash prefix. */
export function appLocation(): { pathname: string; search: string } {
  if (HASH_ROUTER) {
    const [pathname, query = ''] = window.location.hash.replace(/^#/, '').split('?')
    return { pathname: pathname || '/', search: query ? `?${query}` : '' }
  }
  const base = import.meta.env.BASE_URL.replace(/\/$/, '')
  const p = window.location.pathname
  return { pathname: base && p.startsWith(base) ? p.slice(base.length) || '/' : p, search: window.location.search }
}

export function appPathname(): string {
  return appLocation().pathname
}

export function setNavigator(fn: NavigateFn) {
  navigator = fn
}

export function navigateTo(to: string) {
  navigator(to)
}
