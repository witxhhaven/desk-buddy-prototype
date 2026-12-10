import { useEffect, useState, type ReactNode } from 'react'
import { Routes, useLocation, type Location } from 'react-router'
import { Spinner } from '../ui/Spinner'
import { useApp } from '../../store/appStore'

/** How long the simulated load between a task and its chat takes. */
const DELAY_MS = 450
/** The overlay stays this long after the new page is in place, so it appears under the overlay rather than on top of it. */
const SETTLE_MS = 100

type Place = 'task' | 'chat' | 'other'

function placeOf({ pathname, search }: Location): Place {
  if (pathname.startsWith('/chat/')) return 'chat'
  if (pathname.startsWith('/tasks/') || (pathname === '/tasks' && new URLSearchParams(search).has('task'))) return 'task'
  return 'other'
}

function isSwap(from: Location, to: Location) {
  const a = placeOf(from)
  const b = placeOf(to)
  return (a === 'task' && b === 'chat') || (a === 'chat' && b === 'task')
}

/**
 * Prototype only: moving from task details to the chat, or back, first covers the current page
 * with a blurred white overlay and a centred spinner, then swaps the page in underneath it.
 * Everything else routes instantly.
 */
export function DelayedRoutes({ children }: { children: ReactNode }) {
  const location = useLocation()
  const enabled = useApp((s) => s.simulateLoading)
  const [shown, setShown] = useState(location)
  const [settling, setSettling] = useState(false)
  const waiting = enabled && shown.key !== location.key && isSwap(shown, location)

  useEffect(() => {
    if (shown.key === location.key) return
    if (!enabled || !isSwap(shown, location)) {
      setShown(location)
      return
    }
    const id = window.setTimeout(() => {
      setShown(location)
      setSettling(true)
    }, DELAY_MS)
    return () => window.clearTimeout(id)
  }, [location, shown, enabled])

  useEffect(() => {
    if (!settling) return
    const id = window.setTimeout(() => setSettling(false), SETTLE_MS)
    return () => window.clearTimeout(id)
  }, [settling])

  const target = placeOf(location)
  return (
    <>
      <Routes location={waiting ? shown : location}>{children}</Routes>
      {(waiting || settling) && (
        <div
          className="fixed inset-0 z-[65] flex animate-fade-in items-center justify-center bg-white/60 backdrop-blur-sm"
          role="status"
          aria-label={target === 'chat' ? 'Opening chat' : 'Opening task'}
        >
          <Spinner className="size-8 border-[3px] text-brand-600" />
        </div>
      )}
    </>
  )
}
