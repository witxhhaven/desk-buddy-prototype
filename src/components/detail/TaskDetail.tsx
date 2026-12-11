import { ArrowLeft, ArrowUpRight, Check, PanelRightOpen, Star, Trash2, X } from 'lucide-react'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Link } from 'react-router'
import { cn } from '../../lib/utils'
import { confirmDelete } from '../../store/confirmStore'
import { useApp } from '../../store/appStore'
import type { Task } from '../../types'
import { AgentButton } from '../tasks/AgentButton'
import { Button, IconButton } from '../ui/Button'
import { ActivitySection } from './ActivitySection'
import { DetailsCard } from './DetailsCard'
import { FilesCard } from './FilesCard'
import { Tooltip } from '../ui/Tooltip'
import { EditableText } from './Editable'

function DetailActions({ task, onDeleted }: { task: Task; onDeleted: () => void }) {
  const markDone = useApp((s) => s.markDone)
  const reopen = useApp((s) => s.reopen)
  const deleteTask = useApp((s) => s.deleteTask)
  const toggleStar = useApp((s) => s.toggleStar)
  const completed = task.status === 'completed'
  return (
    <div className="flex flex-wrap items-center justify-end gap-2">
      <Tooltip content={task.starred ? 'Unmark as important' : 'Mark as important'}>
        <IconButton
          label={task.starred ? 'Unmark as important' : 'Mark as important'}
          title=""
          aria-pressed={!!task.starred}
          onClick={() => toggleStar(task.id)}
        >
          <Star className={cn('size-4', task.starred ? 'fill-amber-400 text-amber-500' : 'text-ink-400')} />
        </IconButton>
      </Tooltip>
      <AgentButton task={task} />
      {completed ? (
        <Button variant="success" icon={<Check className="size-4" />} onClick={() => reopen(task.id)} title="Click to reopen">
          Completed
        </Button>
      ) : (
        <Button icon={<Check className="size-4" />} onClick={() => markDone(task.id)}>
          Mark as Done
        </Button>
      )}
      <IconButton
        label="Delete task"
        tone="danger"
        onClick={() =>
          confirmDelete([task.title], () => {
            deleteTask(task.id)
            onDeleted()
          })
        }
      >
        <Trash2 className="size-4" />
      </IconButton>
    </div>
  )
}

function TitleBlock({ task }: { task: Task }) {
  const updateTask = useApp((s) => s.updateTask)
  return (
    <div>
      <div className="min-w-0">
        <EditableText
          value={task.title}
          onCommit={(title) => updateTask(task.id, { title })}
          className="py-0.5 text-2xl leading-snug font-semibold text-ink-900"
        />
      </div>
    </div>
  )
}

/** Opening a task clears its NEW / unread highlight in the list and day view. */
function useMarkSeen(task: Task) {
  const markSeen = useApp((s) => s.markSeen)
  const id = task.id
  // Only when a task is opened, not whenever isNew changes: a demo reset while the drawer is open must keep the highlight.
  useEffect(() => {
    if (useApp.getState().tasks.find((t) => t.id === id)?.isNew) markSeen(id)
  }, [id, markSeen])
}

/** True once the element above the sticky bar has scrolled out of view. */
function useStuck() {
  const sentinel = useRef<HTMLDivElement>(null)
  const [stuck, setStuck] = useState(false)
  useEffect(() => {
    const el = sentinel.current
    if (!el) return
    const obs = new IntersectionObserver(([e]) => setStuck(!e.isIntersecting))
    obs.observe(el)
    return () => obs.disconnect()
  }, [])
  return { sentinel, stuck }
}

/**
 * Actions bar that sticks to the top of the scroll area. Once stuck, it shows the task ID
 * and a compact title on the left so you know which task the buttons act on.
 */
function StickyActionBar({ task, gutter, children }: { task: Task; gutter: string; children: ReactNode }) {
  const { sentinel, stuck } = useStuck()
  return (
    <>
      <div ref={sentinel} aria-hidden className="h-px" />
      <div
        className={cn(
          'sticky top-0 z-20 flex items-center gap-3 bg-white py-3 transition-shadow',
          gutter,
          stuck && 'border-b border-line shadow-[0_6px_12px_-10px_rgba(0,0,0,0.25)]',
        )}
      >
        <div className={cn('flex min-w-0 flex-1 items-center gap-2 transition-opacity', stuck ? 'opacity-100' : 'pointer-events-none opacity-0')} aria-hidden={!stuck}>
          <span className="shrink-0 text-xs text-ink-500">{task.id}</span>
          <span className="truncate text-sm font-semibold text-ink-900">{task.title}</span>
        </div>
        {children}
      </div>
    </>
  )
}

/** Drawer version of task details (UT-06, UT-07, BB-08, BB-10, BB-12). */
export function TaskDetailDrawerContent({ task, onClose }: { task: Task; onClose: () => void }) {
  useMarkSeen(task)
  return (
    <div className="px-6 pt-5 pb-10">
      <div className="flex items-center gap-2 text-[13px]">
        <button type="button" onClick={onClose} className="inline-flex items-center gap-1.5 text-ink-500 hover:text-ink-900">
          <ArrowLeft className="size-3.5" /> My tasks
        </button>
        <span className="text-ink-300">/</span>
        <span className="font-medium text-ink-900">{task.id}</span>
        <Link to={`/tasks/${task.id}`} className="ml-auto inline-flex items-center gap-1 text-ink-700 hover:text-ink-900">
          Open full page <ArrowUpRight className="size-3.5" />
        </Link>
        <IconButton label="Close" onClick={onClose} className="ml-2">
          <X className="size-4" />
        </IconButton>
      </div>

      <div className="mt-4">
        <TitleBlock task={task} />
      </div>
      <StickyActionBar task={task} gutter="-mx-6 px-6 mt-1">
        <DetailActions task={task} onDeleted={onClose} />
      </StickyActionBar>
      <div className="mt-2">
        <DetailsCard task={task} />
      </div>
      <div className="mt-4 empty:hidden">
        <FilesCard task={task} />
      </div>
      <div className="mt-12">
        <ActivitySection task={task} />
      </div>
    </div>
  )
}

/** Full-page version: same building blocks in a two-column layout (not in the wireframes). */
export function TaskDetailPageContent({ task, onBack }: { task: Task; onBack: () => void }) {
  useMarkSeen(task)
  return (
    <div className="mx-auto max-w-[1100px] px-10 py-8">
      <div className="flex items-center gap-2 text-[13px]">
        <button type="button" onClick={onBack} className="inline-flex items-center gap-1.5 text-ink-500 hover:text-ink-900">
          <ArrowLeft className="size-3.5" /> My tasks
        </button>
        <span className="text-ink-300">/</span>
        <span className="font-medium text-ink-900">{task.id}</span>
        <Link
          to={`/tasks?task=${task.id}${task.status === 'completed' ? '&tab=completed' : ''}`}
          className="ml-auto inline-flex items-center gap-1.5 text-ink-700 hover:text-ink-900"
          title="Go back to the task list with this task in the side drawer"
        >
          Open as drawer <PanelRightOpen className="size-3.5" />
        </Link>
      </div>
      <div className="mt-4">
        <TitleBlock task={task} />
      </div>
      <StickyActionBar task={task} gutter="-mx-10 px-10">
        <DetailActions task={task} onDeleted={onBack} />
      </StickyActionBar>
      <div className="mt-6 grid grid-cols-[minmax(0,1fr)_380px] items-start gap-8">
        <ActivitySection task={task} />
        <div className="sticky top-20 space-y-4">
          <DetailsCard task={task} />
          <FilesCard task={task} />
        </div>
      </div>
    </div>
  )
}
