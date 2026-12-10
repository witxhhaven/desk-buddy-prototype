import { useEffect, type ReactNode } from 'react'
import { BrowserRouter, HashRouter, Navigate, Route, useNavigate } from 'react-router'
import { DelayedRoutes } from './components/layout/RouteLoadingOverlay'
import { HASH_ROUTER } from './lib/nav'
import { AppShell } from './components/layout/AppShell'
import { setNavigator } from './lib/nav'
import { ChatPage } from './pages/ChatPage'
import { OnboardingPage } from './pages/OnboardingPage'
import { TaskFullPage } from './pages/TaskFullPage'
import { TasksPage } from './pages/TasksPage'
import { useApp } from './store/appStore'

/** Drives the simulation: agent steps, background fetch and scans all advance on this tick. */
function useEngine() {
  const tick = useApp((s) => s.tick)
  useEffect(() => {
    const id = window.setInterval(tick, 250)
    return () => window.clearInterval(id)
  }, [tick])
}

function NavigatorBridge() {
  const navigate = useNavigate()
  useEffect(() => setNavigator((to) => navigate(to)), [navigate])
  return null
}

function Home() {
  const onboarded = useApp((s) => s.onboarding.step === 'done')
  return <Navigate to={onboarded ? '/tasks' : '/onboarding'} replace />
}

function Router({ children }: { children: ReactNode }) {
  if (HASH_ROUTER) return <HashRouter>{children}</HashRouter>
  return <BrowserRouter basename={import.meta.env.BASE_URL.replace(/\/$/, '') || '/'}>{children}</BrowserRouter>
}

export default function App() {
  useEngine()
  return (
    <Router>
      <NavigatorBridge />
      <DelayedRoutes>
        <Route element={<AppShell />}>
          <Route index element={<Home />} />
          <Route path="onboarding" element={<OnboardingPage />} />
          <Route path="tasks" element={<TasksPage />} />
          <Route path="tasks/:taskId" element={<TaskFullPage />} />
          <Route path="chat/:chatId" element={<ChatPage />} />
          <Route path="*" element={<Home />} />
        </Route>
      </DelayedRoutes>
    </Router>
  )
}
