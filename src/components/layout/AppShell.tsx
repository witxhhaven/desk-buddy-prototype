import { Menu } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Outlet, useLocation } from 'react-router'
import { cn } from '../../lib/utils'
import { Sidebar } from './Sidebar'
import { Toaster } from '../ui/Toaster'
import { ConfirmDialog } from '../ui/ConfirmDialog'
import { DemoPanel } from '../demo/DemoPanel'

/**
 * Sidebar sits beside the page from 1024px up. Narrower, it slides in over the page from a
 * menu button in a slim top bar, and closes on navigation or a tap on the scrim.
 */
export function AppShell() {
  const [navOpen, setNavOpen] = useState(false)
  const { pathname } = useLocation()
  useEffect(() => setNavOpen(false), [pathname])

  return (
    <div className="flex h-full">
      <div
        className={cn('fixed inset-0 z-40 bg-ink-900/20 transition-opacity lg:hidden', navOpen ? 'opacity-100' : 'pointer-events-none opacity-0')}
        onClick={() => setNavOpen(false)}
        aria-hidden
      />
      <div
        className={cn(
          'fixed inset-y-0 left-0 z-50 transition-transform lg:static lg:z-auto lg:translate-x-0 lg:transition-none',
          navOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full',
        )}
      >
        <Sidebar onClose={() => setNavOpen(false)} />
      </div>
      <main className="relative flex min-w-0 flex-1 flex-col overflow-y-auto">
        <div className="sticky top-0 z-30 flex items-center gap-3 border-b border-line bg-white/95 px-4 py-2.5 backdrop-blur lg:hidden">
          <button
            type="button"
            aria-label="Open menu"
            onClick={() => setNavOpen(true)}
            className="flex size-8 items-center justify-center rounded-md text-ink-700 hover:bg-black/5"
          >
            <Menu className="size-5" />
          </button>
          <span className="text-lg font-semibold">Desk</span>
        </div>
        <div className="min-w-0 flex-1">
          <Outlet />
        </div>
      </main>
      <Toaster />
      <ConfirmDialog />
      <DemoPanel />
    </div>
  )
}
