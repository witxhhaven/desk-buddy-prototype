import { DEFAULT_NAME, saveName, storedName } from '../../lib/userName'
import { FlaskConical, X } from 'lucide-react'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { useNavigate } from 'react-router'
import { useApp } from '../../store/appStore'
import type { AgentState } from '../../types'
import { cn } from '../../lib/utils'

const SCRIPTED = [
  { id: 'T042', label: 'T042 · Q4 headcount (hero, BB series)' },
  { id: 'T038', label: 'T038 · Budget figures' },
  { id: 'T041', label: 'T041 · Options paper' },
  { id: 'T043', label: 'T043 · Login complaints' },
]

const STATES: { id: AgentState; label: string; ref: string }[] = [
  { id: 'idle', label: 'Not started', ref: 'UT-06' },
  { id: 'working', label: 'Desk Buddy working', ref: 'UT-07 / BB-06' },
  { id: 'review_artifact', label: 'Review first cut', ref: 'BB-08 / BB-09' },
  { id: 'review_reply', label: 'Review reply', ref: 'BB-10 / BB-11' },
  { id: 'done', label: 'Completed', ref: 'BB-12' },
]

function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="border-t border-white/10 px-4 py-3 first:border-t-0">
      <div className="mb-2 text-[10px] font-semibold tracking-wider text-white/50 uppercase">{title}</div>
      {children}
    </div>
  )
}

function Btn({ children, onClick, active, danger }: { children: ReactNode; onClick: () => void; active?: boolean; danger?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'rounded-md px-2.5 py-1 text-xs transition-colors',
        active ? 'bg-white text-ink-900' : danger ? 'bg-red-500/20 text-red-200 hover:bg-red-500/30' : 'bg-white/10 text-white hover:bg-white/20',
      )}
    >
      {children}
    </button>
  )
}

/** Name shown in task quotes and drafts. Saved on Enter or blur; the page reloads so the tasks are rebuilt with it. */
function NameField() {
  const [value, setValue] = useState(() => storedName() || DEFAULT_NAME)
  const save = () => {
    const next = value.trim()
    if (next === (storedName().trim() || DEFAULT_NAME)) return
    saveName(next)
    if (!next) setValue(DEFAULT_NAME)
    window.location.reload()
  }
  return (
    <>
      <input
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onBlur={save}
        onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
        placeholder={DEFAULT_NAME}
        aria-label="Your name"
        className="h-8 w-full rounded-md bg-white/10 px-2.5 text-xs text-white placeholder:text-white/40 focus:bg-white/15 focus:outline-none"
      />
      <p className="mt-1.5 text-[11px] text-white/50">Used in task messages and drafts. Changing it resets the task list.</p>
    </>
  )
}

/**
 * Facilitator controls for user testing. They are not part of the product UI.
 * Jump any scripted task to a wireframe state, change the simulation speed, or reset.
 */
/** The "Jump a task to a state" tool is hidden for demos. Flip to true to bring it back. */
const SHOW_JUMP = false

export function DemoPanel() {
  const [open, setOpen] = useState(false)
  const [taskId, setTaskId] = useState('T042')
  const [confirmReset, setConfirmReset] = useState(false)
  const navigate = useNavigate()
  const s = useApp()
  const root = useRef<HTMLDivElement>(null)

  // Click anywhere outside the panel (or press Escape) to dismiss it.
  useEffect(() => {
    if (!open) return
    const onDown = (e: MouseEvent) => {
      if (root.current && !root.current.contains(e.target as Node)) setOpen(false)
    }
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('mousedown', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  const jump = (state: AgentState) => {
    if (s.onboarding.step !== 'done') s.skipOnboarding()
    s.jumpAgent(taskId, state)
    navigate(state === 'done' ? `/tasks?task=${taskId}&tab=completed` : `/tasks?task=${taskId}`)
  }

  return (
    <div ref={root} className="fixed bottom-4 left-4 z-[70] flex flex-col items-start gap-2">
      {open && (
        <div className="w-[340px] animate-pop-in overflow-hidden rounded-xl bg-ink-900 text-white shadow-2xl">
          <div className="flex items-center justify-between px-4 py-3">
            <div>
              <div className="text-sm font-semibold">Prototype controls</div>
              <div className="text-[11px] text-white/50">For facilitators. Not part of the product.</div>
            </div>
            <button type="button" aria-label="Close" onClick={() => setOpen(false)} className="rounded p-1 hover:bg-white/10">
              <X className="size-4" />
            </button>
          </div>

          {SHOW_JUMP && (
          <Group title="Jump a task to a state">
            <select
              value={taskId}
              onChange={(e) => setTaskId(e.target.value)}
              className="mb-2 h-8 w-full rounded-md bg-white/10 px-2 text-xs text-white focus:outline-none [&>option]:text-ink-900"
            >
              {SCRIPTED.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.label}
                </option>
              ))}
            </select>
            <div className="grid grid-cols-1 gap-1">
              {STATES.map((st) => (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => jump(st.id)}
                  className="flex items-center justify-between rounded-md bg-white/5 px-2.5 py-1.5 text-left text-xs hover:bg-white/15"
                >
                  {st.label}
                  <span className="text-[10px] text-white/40">{st.ref}</span>
                </button>
              ))}
            </div>
          </Group>
          )}

          <Group title="Your name">
            <NameField />
          </Group>

          <Group title="Simulation speed">
            <div className="flex gap-1.5">
              {[1, 3, 10].map((n) => (
                <Btn key={n} active={s.speed === n} onClick={() => s.setSpeed(n)}>
                  {n}×
                </Btn>
              ))}
            </div>
          </Group>

          <Group title="Loading between task and chat">
            <button
              type="button"
              role="switch"
              aria-checked={s.simulateLoading}
              onClick={() => s.setSimulateLoading(!s.simulateLoading)}
              className="flex w-full items-center justify-between text-xs text-white"
            >
              <span>{s.simulateLoading ? 'On · overlay and spinner' : 'Off · instant'}</span>
              <span className={cn('relative h-5 w-9 rounded-full transition-colors', s.simulateLoading ? 'bg-brand-500' : 'bg-white/20')}>
                <span
                  className={cn('absolute top-0.5 left-0.5 size-4 rounded-full bg-white shadow transition-transform', s.simulateLoading && 'translate-x-4')}
                />
              </span>
            </button>
          </Group>

          <Group title="Onboarding">
            <div className="flex flex-wrap gap-1.5">
              <Btn
                onClick={() => {
                  s.restartOnboarding()
                  navigate('/onboarding')
                }}
              >
                Restart onboarding
              </Btn>
            </div>
          </Group>

          <Group title="Tasks">
            <div className="flex flex-wrap gap-1.5">
              <Btn
                onClick={() => {
                  // Fresh start on the task list: skip onboarding if needed, list view, no task open.
                  s.resetTasks()
                  s.skipOnboarding()
                  s.setTaskView('list')
                  navigate('/tasks')
                }}
              >
                Reset task status
              </Btn>
            </div>
          </Group>

          <Group title="Reset">
            {confirmReset ? (
              <div className="flex items-center gap-2 text-xs">
                Clear all changes?
                <Btn
                  danger
                  onClick={() => {
                    s.resetAll()
                    setConfirmReset(false)
                    navigate('/')
                  }}
                >
                  Yes, reset
                </Btn>
                <Btn onClick={() => setConfirmReset(false)}>Cancel</Btn>
              </div>
            ) : (
              <Btn danger onClick={() => setConfirmReset(true)}>
                Reset everything
              </Btn>
            )}
          </Group>
        </div>
      )}
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-label="Prototype controls"
        title="Prototype controls"
        className="flex size-9 items-center justify-center rounded-full bg-ink-900 text-white shadow-lg hover:bg-ink-700"
      >
        <FlaskConical className="size-4" />
      </button>
    </div>
  )
}
