import { Bot, FolderPlus, ListChecks, MessageSquarePlus, PanelLeft, Plug, Sparkles } from 'lucide-react'
import type { ReactNode } from 'react'
import { NavLink, useLocation } from 'react-router'
import { RECENT_CHATS } from '../../data/chats'
import { cn } from '../../lib/utils'
import { openTasks, useApp } from '../../store/appStore'
import { CountBadge } from '../ui/Chip'
import { Spinner } from '../ui/Spinner'

const NOT_IN_PROTOTYPE = 'Not part of this prototype (Task feature only)'

function NavItem({
  icon,
  label,
  to,
  trailing,
  disabled,
  muted,
  end,
}: {
  icon: ReactNode
  label: ReactNode
  to?: string
  trailing?: ReactNode
  disabled?: boolean
  muted?: boolean
  end?: boolean
}) {
  const cls = 'flex h-10 items-center gap-3 rounded-lg px-2 text-[15px] transition-colors'
  if (!to || disabled) {
    return (
      <div title={NOT_IN_PROTOTYPE} className={cn(cls, 'cursor-default', muted ? 'text-ink-400' : 'text-ink-900')}>
        <span className="text-ink-400">{icon}</span>
        <span className="flex-1">{label}</span>
        {trailing}
      </div>
    )
  }
  return (
    <NavLink
      to={to}
      end={end}
      className={({ isActive }) =>
        cn(cls, isActive ? 'bg-brand-100/70 font-medium text-brand-700' : 'text-ink-900 hover:bg-black/[0.03]')
      }
    >
      {({ isActive }) => (
        <>
          <span className={isActive ? 'text-brand-600' : 'text-ink-400'}>{icon}</span>
          <span className="flex-1">{label}</span>
          {trailing}
        </>
      )}
    </NavLink>
  )
}

export function Sidebar({ onClose }: { onClose?: () => void }) {
  const tasks = useApp((s) => s.tasks)
  const chats = useApp((s) => s.chats)
  const onboardingStep = useApp((s) => s.onboarding.step)
  const scanning = useApp((s) => s.scan.scanningSince !== null)
  const location = useLocation()

  const fetching = onboardingStep === 'fetching' || scanning
  const onboarded = onboardingStep === 'done'
  const count = openTasks(tasks).length
  const taskChats = chats.filter((c) => c.taskId)
  const onTaskArea = location.pathname.startsWith('/tasks') || location.pathname.startsWith('/onboarding')

  return (
    <aside className="flex h-full w-[280px] shrink-0 flex-col border-r border-line bg-surface">
      {/* Brand */}
      <div className="flex items-center gap-3 border-b border-line px-5 py-4">
        <span className="size-7 rounded-full bg-ink-300/60" />
        <div className="flex-1">
          <div className="text-[9px] font-semibold tracking-wide text-ink-500">GOVTECH</div>
          <div className="flex items-center gap-2">
            <span className="text-xl font-semibold">Desk</span>
            <span className="rounded-full border border-ink-300 px-2 py-px text-[9px] font-medium text-ink-500">BETA</span>
          </div>
        </div>
        {/* Closes the slide-in menu on narrow screens; decorative beside the page. */}
        <button
          type="button"
          aria-label="Close menu"
          onClick={onClose}
          className="flex size-7 items-center justify-center rounded text-ink-400 hover:bg-black/5 lg:pointer-events-none lg:hover:bg-transparent"
          tabIndex={-1}
        >
          <PanelLeft className="size-4" aria-hidden />
        </button>
      </div>

      <nav className="space-y-1 px-3 py-4">
        <NavItem icon={<MessageSquarePlus className="size-[18px]" />} label="New Chat" to="/" end />
        <NavItem
          icon={<ListChecks className="size-[18px]" />}
          label="Task"
          to={onboarded ? '/tasks' : '/onboarding'}
          trailing={
            fetching ? (
              <Spinner className="text-brand-600" />
            ) : onboarded && count > 0 ? (
              <CountBadge>{count}</CountBadge>
            ) : null
          }
        />
        <NavItem
          icon={<FolderPlus className="size-[18px]" />}
          label={
            <>
              New Project <span className="ml-1 text-xs text-ink-400">(Coming Soon)</span>
            </>
          }
          disabled
          muted
        />
        <NavItem icon={<Plug className="size-[18px]" />} label="Connectors" disabled />
        <NavItem
          icon={<Sparkles className="size-[18px]" />}
          label="Chat Assistants"
          disabled
          trailing={<span className="rounded-full bg-brand-50 px-2 py-0.5 text-[9px] font-semibold text-brand-600">NEW!</span>}
        />
        <NavItem icon={<Bot className="size-[18px]" />} label="Agents" disabled />
      </nav>

      <div className="flex min-h-0 flex-1 flex-col">
        <div className="flex items-center gap-2 px-5 pb-2 text-[11px] font-semibold tracking-wide text-ink-500">
          RECENT CHATS <span className="size-2 rounded-full bg-ink-300" />
        </div>
        <div className="flex-1 overflow-y-auto pb-4">
          {taskChats.map((c) => (
            <NavLink
              key={c.id}
              to={`/chat/${c.id}`}
              className={({ isActive }) =>
                cn('block px-5 py-2.5', isActive ? 'bg-brand-100/60 text-brand-700' : 'hover:bg-black/[0.03]')
              }
            >
              {({ isActive }) => (
                <>
                  <div className="flex items-center gap-2">
                    <span className={cn('truncate text-[15px]', isActive ? 'text-brand-700' : 'text-ink-900', c.unread && 'font-semibold')}>{c.title}</span>
                    {c.unread && <span className="size-2 shrink-0 rounded-full bg-amber-500" aria-label="Needs your review" />}
                  </div>
                  <div className={cn('text-xs', isActive ? 'text-brand-600' : 'text-ink-500')}>My AI Assistant</div>
                </>
              )}
            </NavLink>
          ))}
          {RECENT_CHATS.map((c) => (
            <div key={c.title} title={NOT_IN_PROTOTYPE} className={cn('cursor-default px-5 py-2.5', !onTaskArea && 'opacity-90')}>
              <div className="truncate text-[15px] text-ink-900">{c.title}</div>
              <div className="text-xs text-ink-500">{c.assistant}</div>
            </div>
          ))}
        </div>
      </div>
    </aside>
  )
}
