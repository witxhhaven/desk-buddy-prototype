import { Check, RotateCcw, Star, Trash2 } from 'lucide-react'
import { getPerson } from '../../data/people'
import { deadlineRelative, deadlineTone, formatDate, formatDay, formatTime } from '../../lib/time'
import { cn } from '../../lib/utils'
import { useApp } from '../../store/appStore'
import { confirmDelete } from '../../store/confirmStore'
import type { Task } from '../../types'
import { Avatar } from '../ui/Avatar'
import { Button, IconButton } from '../ui/Button'
import { Checkbox } from '../ui/Checkbox'
import { SourceChip } from '../ui/Chip'
import { Tooltip } from '../ui/Tooltip'
import { AgentButton } from './AgentButton'

/**
 * One line per task with Deadline, From and actions columns once the table itself is 680px wide
 * (a container query, so it tracks the space beside the sidebar, not the window).
 * Narrower: deadline, requester and actions drop to a second line under the title.
 */
export const ROW_GRID =
  'grid grid-cols-[40px_28px_minmax(0,1fr)] items-center gap-x-2 @min-[680px]:grid-cols-[40px_28px_minmax(0,1fr)_110px_56px_236px]'

/** Two lines: relative label (red when overdue, amber when due today) over the date in grey. */
export function DeadlineCell({ task }: { task: Task }) {
  if (task.status === 'completed' && task.completedAt) {
    return <span className="text-[13px] text-ink-500">{formatDate(task.completedAt)}</span>
  }
  if (!task.deadline) return <span className="text-[13px] font-medium text-ink-400">No date</span>
  const tone = deadlineTone(task.deadline)
  const today = deadlineRelative(task.deadline) === 'Due today'
  return (
    <div className="leading-tight whitespace-nowrap">
      <div
        className={cn(
          'text-[13px] font-semibold',
          tone === 'overdue' ? 'text-red-700' : today ? 'text-orange-600' : 'text-ink-900',
        )}
      >
        {deadlineRelative(task.deadline)}
      </div>
      <div className="mt-0.5 text-xs text-ink-500">{formatDate(task.deadline)}</div>
    </div>
  )
}

export function RequesterAvatar({ task }: { task: Task }) {
  const p = getPerson(task.requesterId)
  return (
    <Tooltip
      content={
        <>
          <div className="font-semibold">{p.name}</div>
          <div className="text-white/70">
            {task.requesterId === 'me' ? 'Added' : 'Requested'} {formatDay(task.requestedAt)}, {formatTime(task.requestedAt)}
          </div>
        </>
      }
    >
      <span tabIndex={0} className="rounded-full focus-visible:outline-2 focus-visible:outline-brand-500">
        <Avatar initials={p.initials} size="sm" />
      </span>
    </Tooltip>
  )
}

/** Second line under the title: source chip · ID · context (or live agent status). */
export function RowMeta({ task }: { task: Task }) {
  return (
    <div className="mt-1 flex min-w-0 items-center gap-2 text-xs text-ink-500">
      <SourceChip source={task.source} />
      <span>{task.id}</span>
      {task.context && (
        <>
          <span aria-hidden>·</span>
          <span className="truncate">{task.context}</span>
        </>
      )}
    </div>
  )
}

export function TaskRow({
  task,
  selected,
  onSelect,
  onOpen,
}: {
  task: Task
  selected: boolean
  onSelect: (v: boolean) => void
  onOpen: () => void
}) {
  const toggleStar = useApp((s) => s.toggleStar)
  const markDone = useApp((s) => s.markDone)
  const reopen = useApp((s) => s.reopen)
  const deleteTask = useApp((s) => s.deleteTask)
  const completed = task.status === 'completed'

  return (
    <div
      role="row"
      tabIndex={0}
      onClick={onOpen}
      onKeyDown={(e) => e.key === 'Enter' && onOpen()}
      className={cn(
        ROW_GRID,
        'group relative cursor-pointer border-b border-line px-0 py-2.5 pr-3 transition-colors last:border-b-0 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand-500',
        selected ? 'bg-brand-50' : task.isNew ? 'bg-brand-50/40 hover:bg-brand-50/70' : 'hover:bg-surface',
      )}
    >
      {(task.isNew || selected) && <span className="absolute inset-y-0 left-0 w-0.5 bg-brand-600" aria-hidden />}
      <div className="flex justify-center">
        <Checkbox checked={selected} onChange={onSelect} label={`Select ${task.title}`} />
      </div>
      <div className="flex justify-center">
        <Tooltip content={task.starred ? 'Unmark as important' : 'Mark as important'}>
          <button
            type="button"
            aria-label={task.starred ? 'Unmark as important' : 'Mark as important'}
            aria-pressed={task.starred}
            onClick={(e) => {
              e.stopPropagation()
              toggleStar(task.id)
            }}
            className="flex size-7 items-center justify-center rounded hover:bg-black/5"
          >
            <Star className={cn('size-4', task.starred ? 'fill-amber-400 text-amber-500' : 'text-ink-400')} />
          </button>
        </Tooltip>
      </div>

      <div className="min-w-0">
        <div className="flex items-baseline gap-2 @min-[680px]:items-center">
          {task.isNew && task.fromScan && !completed && <span className="text-xs font-semibold text-brand-600">NEW</span>}
          {/* Titles wrap on the stacked layout and truncate on the one-line layout. */}
          <span className={cn('text-sm font-medium @min-[680px]:truncate', completed ? 'text-ink-500' : 'text-ink-900')}>
            {task.title}
          </span>
        </div>
        <RowMeta task={task} />
      </div>

      {/* A second line under the title on narrow screens; its own columns from 1280px (display: contents). */}
      <div className="col-start-3 mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-2 @min-[680px]:contents">
      <DeadlineCell task={task} />
      <div>
        <RequesterAvatar task={task} />
      </div>

      <div className="ml-auto flex items-center justify-end gap-2 @min-[680px]:ml-0" onClick={(e) => e.stopPropagation()}>
        {completed ? (
          <Button size="sm" onClick={() => reopen(task.id)} icon={<RotateCcw className="size-3.5" />}>
            Reopen
          </Button>
        ) : (
          <>
            <AgentButton task={task} className="w-[150px]" />
            <Tooltip content="Mark as done">
              <IconButton label="Mark as done" title="" tone="bordered" onClick={() => markDone(task.id)}>
                <Check className="size-4" />
              </IconButton>
            </Tooltip>
          </>
        )}
        <Tooltip content="Delete task">
          <IconButton label="Delete task" title="" tone="danger" onClick={() => confirmDelete([task.title], () => deleteTask(task.id))}>
            <Trash2 className="size-4" />
          </IconButton>
        </Tooltip>
      </div>
      </div>
    </div>
  )
}
