import { Outlet } from 'react-router'
import { Sidebar } from './Sidebar'
import { Toaster } from '../ui/Toaster'
import { DemoPanel } from '../demo/DemoPanel'

export function AppShell() {
  return (
    <div className="flex h-full min-w-[1200px]">
      <Sidebar />
      <main className="relative min-w-0 flex-1 overflow-y-auto">
        <Outlet />
      </main>
      <Toaster />
      <DemoPanel />
    </div>
  )
}
