import { CalendarX2, Check, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, ExternalLink, MoreVertical, Star, Trash2 } from 'lucide-react'
import { useLayoutEffect, useRef, useState, type CSSProperties, type DragEvent, type ReactNode } from 'react'
import { DEADLINE_TONE_CLASS } from '../../lib/deadline'
import { deadlineTone, formatDate, formatDay, formatTime, isoDay, toIso } from '../../lib/time'
import { cn } from '../../lib/utils'
import { confirmDelete } from '../../store/confirmStore'
import { useApp } from '../../store/appStore'
import { toast } from '../../store/toastStore'
import type { Task } from '../../types'
import { Button, IconButton } from '../ui/Button'
import { Checkbox } from '../ui/Checkbox'
import { SourceChip } from '../ui/Chip'
import { MenuItem, Popover } from '../ui/Popover'
import { AgentButton } from './AgentButton'
import { RequesterAvatar } from './TaskRow'

/** Days in the scrollable range, from today. Extends further if a deadline is later. */
const MIN_DAYS = 14
/** Past days shown to the left of Today. Older overdue tasks stay at the top of Today. */
const PAST_DAYS = 7
const GAP = 8
const COL_WIDTH = 300
const DRAG_TYPE = 'text/x-desk-task'

/** "Thu, 10 Dec" for column headers. */
const colLabel = (iso: string) => formatDay(iso).replace(' ', ', ')

/** Card used in the day board (B-30): select, star, ⋮ menu, title, source, Draft with Desk, requester. */
function DayCard({
  task,
  overdue,
  selected,
  onSelect,
  onOpen,
}: {
  task: Task
  overdue?: boolean
  selected: boolean
  onSelect: (on: boolean) => void
  onOpen: () => void
}) {
  const toggleStar = useApp((s) => s.toggleStar)
  const markDone = useApp((s) => s.markDone)
  const deleteTask = useApp((s) => s.deleteTask)
  const updateTask = useApp((s) => s.updateTask)
  const [dragging, setDragging] = useState(false)

  return (
    <div
      role="button"
      tabIndex={0}
      draggable
      onDragStart={(e) => {
        e.dataTransfer.setData(DRAG_TYPE, task.id)
        e.dataTransfer.effectAllowed = 'move'
        setDragging(true)
      }}
      onDragEnd={() => setDragging(false)}
      onClick={onOpen}
      onKeyDown={(e) => e.key === 'Enter' && onOpen()}
      className={cn(
        'group cursor-grab rounded-lg border bg-white p-2.5 shadow-sm transition active:cursor-grabbing',
        task.isNew ? 'border-dashed border-brand-300' : 'border-line',
        selected && 'border-solid border-brand-500 ring-1 ring-brand-500',
        dragging && 'opacity-40',
        'hover:border-brand-300 hover:shadow-md focus-visible:outline-2 focus-visible:outline-brand-500',
      )}
    >
      <div className="flex items-start gap-2">
        <div className="pt-0.5" onClick={(e) => e.stopPropagation()}>
          <Checkbox checked={selected} onChange={onSelect} label={`Select ${task.title}`} />
        </div>
        <div className="min-w-0 flex-1">
          <div className="mb-1 flex min-w-0 items-center gap-2">
            {task.isNew && task.fromScan && <span className="text-[11px] font-semibold text-brand-600">NEW</span>}
            <SourceChip source={task.source} />
            <span className="text-[11px] text-ink-400">{task.id}</span>
          </div>
          <div className="line-clamp-2 text-[13px] leading-snug font-medium text-ink-900">{task.title}</div>
          {task.deadline && (
            <div className={cn('mt-0.5 text-[11px]', DEADLINE_TONE_CLASS[deadlineTone(task.deadline)])}>
              {overdue || deadlineTone(task.deadline) === 'overdue' ? 'Overdue' : 'Due'} · {formatDate(task.deadline)}
            </div>
          )}
        </div>
        <button
          type="button"
          aria-label={task.starred ? 'Unstar' : 'Star'}
          aria-pressed={task.starred}
          onClick={(e) => {
            e.stopPropagation()
            toggleStar(task.id)
          }}
          className="-mt-0.5 flex size-6 shrink-0 items-center justify-center rounded hover:bg-black/5"
        >
          <Star className={cn('size-3.5', task.starred ? 'fill-amber-400 text-amber-500' : 'text-ink-400')} />
        </button>
        <div onClick={(e) => e.stopPropagation()} className="-mt-0.5 -mr-1">
          <Popover
            align="right"
            panelClassName="w-52"
            trigger={(open, toggle) => (
              <button
                type="button"
                aria-label="More actions"
                onClick={toggle}
                className={cn('flex size-6 items-center justify-center rounded text-ink-500 hover:bg-black/5', open && 'bg-black/5')}
              >
                <MoreVertical className="size-3.5" />
              </button>
            )}
          >
            {(close) => (
              <>
                <MenuItem
                  icon={<ExternalLink className="size-4" />}
                  onClick={() => {
                    close()
                    onOpen()
                  }}
                >
                  Open details
                </MenuItem>
                <MenuItem
                  icon={<Check className="size-4" />}
                  onClick={() => {
                    close()
                    markDone(task.id)
                  }}
                >
                  Mark as done
                </MenuItem>
                {task.deadline && (
                  <MenuItem
                    icon={<CalendarX2 className="size-4" />}
                    onClick={() => {
                      close()
                      updateTask(task.id, { deadline: null })
                    }}
                  >
                    Remove deadline
                  </MenuItem>
                )}
                <MenuItem
                  icon={<Trash2 className="size-4 text-red-600" />}
                  onClick={() => {
                    close()
                    confirmDelete([task.title], () => deleteTask(task.id))
                  }}
                >
                  <span className="text-red-600">Delete</span>
                </MenuItem>
              </>
            )}
          </Popover>
        </div>
      </div>

      <div className="mt-2 flex items-center gap-2 pl-6">
        <div className="min-w-0 flex-1" onClick={(e) => e.stopPropagation()}>
          <AgentButton task={task} size="xs" className="w-full" />
        </div>
        <RequesterAvatar task={task} />
      </div>
    </div>
  )
}

/** A drop target column. `deadline` is the ISO day it sets, or null for No date. */
function Column({
  deadline,
  header,
  highlight,
  className,
  children,
  emptyHint,
  count,
  style,
}: {
  style?: CSSProperties
  deadline: string | null
  header: ReactNode
  highlight?: boolean
  className?: string
  children: ReactNode
  emptyHint?: string
  count: number
}) {
  const updateTask = useApp((s) => s.updateTask)
  const [over, setOver] = useState(false)

  const onDrop = (e: DragEvent) => {
    e.preventDefault()
    setOver(false)
    const id = e.dataTransfer.getData(DRAG_TYPE)
    const task = useApp.getState().tasks.find((t) => t.id === id)
    if (!task || task.deadline === deadline) return
    const previous = task.deadline
    updateTask(id, { deadline })
    toast({
      text: deadline ? `${id} moved to ${formatDay(deadline)}` : `${id} deadline removed`,
      action: {
        label: 'Undo',
        onClick: () => updateTask(id, { deadline: previous }),
      },
    })
  }

  return (
    <section
      onDragOver={(e) => {
        if (!e.dataTransfer.types.includes(DRAG_TYPE)) return
        e.preventDefault()
        e.dataTransfer.dropEffect = 'move'
        setOver(true)
      }}
      onDragLeave={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node)) setOver(false)
      }}
      onDrop={onDrop}
      style={style}
      className={cn(
        'flex h-full min-w-0 flex-col rounded-xl p-2 transition-colors',
        highlight ? 'bg-brand-100/60' : 'bg-surface',
        over && 'bg-brand-100 ring-2 ring-brand-400 ring-inset',
        className,
      )}
    >
      <div className="flex items-center gap-2 px-1.5 pt-1 pb-2">{header}</div>
      <div className="-mx-1 flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto px-1 pb-1">
        {children}
        {count === 0 && (
          <div
            className={cn(
              'flex flex-1 items-start justify-center rounded-lg border border-dashed px-3 pt-6 text-center text-xs',
              over ? 'border-brand-400 text-brand-700' : 'border-line text-ink-400',
            )}
          >
            {over ? 'Drop to set this deadline' : (emptyHint ?? 'Nothing due')}
          </div>
        )}
      </div>
    </section>
  )
}

/**
 * "By day" view of My tasks (B-30 / B-25): No date pinned on the left, then day columns
 * that scroll sideways from today. Overdue tasks sit at the top of Today. ‹ › scroll by
 * three days, Today scrolls back. Drag a card onto a column to change its deadline.
 */
export function DayBoard({
  tasks,
  selectedIds,
  onSelect,
  onOpen,
  className,
}: {
  className?: string
  tasks: Task[]
  selectedIds: Set<string>
  onSelect: (id: string, on: boolean) => void
  onOpen: (id: string) => void
}) {
  const [noDateOpen, setNoDateOpen] = useState(true)
  const scroller = useRef<HTMLDivElement>(null)
  const board = useRef<HTMLDivElement>(null)
  const [height, setHeight] = useState(560)
  const today = isoDay(0)

  const latest = tasks.reduce((m, t) => (t.deadline && t.deadline > m ? t.deadline : m), today)
  const span = Math.max(MIN_DAYS, Math.round((Date.parse(latest) - Date.parse(today)) / 86_400_000) + 3)
  const days = Array.from({ length: PAST_DAYS + span }, (_, i) => isoDay(i - PAST_DAYS))
  const firstDay = days[0]
  const noDate = tasks.filter((t) => !t.deadline)
  // Overdue tasks older than the first column shown are pulled into Today.
  const olderThanRange = tasks.filter((t) => t.deadline && t.deadline < firstDay)
  const todayLeft = PAST_DAYS * (COL_WIDTH + GAP)

  // Columns fill the rest of the window; each column scrolls its own cards.
  useLayoutEffect(() => {
    const fit = () => {
      const top = board.current?.getBoundingClientRect().top ?? 0
      setHeight(Math.max(420, window.innerHeight - top - 24))
    }
    fit()
    window.addEventListener('resize', fit)
    return () => window.removeEventListener('resize', fit)
  }, [])
  // Open on Today, with the past week available to the left.
  useLayoutEffect(() => {
    scroller.current?.scrollTo({ left: todayLeft })
  }, [todayLeft])

  const scrollDays = (dir: -1 | 1) => scroller.current?.scrollBy({ left: dir * (COL_WIDTH + 8) * 3, behavior: 'smooth' })

  const card = (t: Task, isOverdue = false) => (
    <DayCard key={t.id} task={t} overdue={isOverdue} selected={selectedIds.has(t.id)} onSelect={(on) => onSelect(t.id, on)} onOpen={() => onOpen(t.id)} />
  )

  return (
    <section className={className ?? 'mt-8'}>
      <div className="mb-3 flex items-center gap-2 px-1">
        <h2 className="text-lg font-semibold">To do</h2>
        <span className="rounded-md bg-surface px-1.5 text-xs font-medium text-ink-500 ring-1 ring-line">{tasks.length}</span>
        <div className="ml-auto flex items-center gap-2">
          <IconButton label="Earlier days" tone="bordered" onClick={() => scrollDays(-1)}>
            <ChevronLeft className="size-4" />
          </IconButton>
          <Button size="sm" onClick={() => scroller.current?.scrollTo({ left: todayLeft, behavior: 'smooth' })}>
            Today
          </Button>
          <IconButton label="Later days" tone="bordered" onClick={() => scrollDays(1)}>
            <ChevronRight className="size-4" />
          </IconButton>
        </div>
      </div>

      <div
        ref={(el) => {
          board.current = el
          scroller.current = el
        }}
        className="flex snap-x gap-2 overflow-x-auto pb-2"
        style={{ height }}
        aria-label="Days"
      >
        {noDateOpen ? (
          <Column
            deadline={null}
            count={noDate.length}
            emptyHint="Drag a card here to clear its deadline"
            className="sticky left-0 z-10 w-[280px] shrink-0 border border-line bg-white shadow-[8px_0_0_0_white]"
            header={
              <>
                <span className="text-[13px] font-semibold text-ink-900">No date · {noDate.length}</span>
                <button
                  type="button"
                  aria-label="Collapse No date"
                  onClick={() => setNoDateOpen(false)}
                  className="ml-auto flex size-6 items-center justify-center rounded border border-line text-ink-500 hover:bg-surface"
                >
                  <ChevronsLeft className="size-3.5" />
                </button>
              </>
            }
          >
            {noDate.map((t) => card(t))}
            {noDate.length > 0 && <p className="px-1 text-[11px] text-ink-400">Drag a card onto a day to set its deadline</p>}
          </Column>
        ) : (
          <button
            type="button"
            onClick={() => setNoDateOpen(true)}
            aria-label={`Expand No date (${noDate.length})`}
            className="sticky left-0 z-10 flex w-11 shrink-0 flex-col items-center gap-3 rounded-xl border border-line bg-white py-2 text-ink-700 shadow-[8px_0_0_0_white] hover:bg-surface"
          >
            <span className="flex size-6 items-center justify-center rounded border border-line">
              <ChevronsRight className="size-3.5" />
            </span>
            <span className="text-[13px] font-semibold [writing-mode:vertical-rl]">No date</span>
            <span className="flex size-5 items-center justify-center rounded-full bg-brand-100 text-[11px] font-semibold text-brand-700">{noDate.length}</span>
          </button>
        )}

        <>
          {days.map((iso) => {
            const isToday = iso === today
            const isPast = iso < today
            const due = tasks.filter((t) => t.deadline === iso)
            const lateHere = isToday ? olderThanRange : []
            const n = due.length + lateHere.length
            return (
              <Column
                key={iso}
                deadline={iso}
                highlight={isToday}
                count={n}
                className={cn('shrink-0 snap-start', isPast && 'bg-surface/60')}
                style={{ width: COL_WIDTH, scrollMarginLeft: (noDateOpen ? 280 : 44) + GAP }}
                header={
                  <>
                    <span className={cn('text-[13px] font-semibold', isToday ? 'text-brand-700' : isPast ? 'text-ink-400' : 'text-ink-900')}>
                      {colLabel(iso)}
                      {isToday && ' · Today'}
                    </span>
                    {n > 0 && <span className="ml-auto text-xs text-ink-500">{n}</span>}
                  </>
                }
              >
                {lateHere.map((t) => card(t, true))}
                {due.map((t) => card(t, isPast))}
              </Column>
            )
          })}
        </>
      </div>
    </section>
  )
}

/** Read-only card for the Completed day board: title, completion time, source and requester. */
function CompletedCard({ task, onOpen }: { task: Task; onOpen: () => void }) {
  return (
    <div
      role="button"
      tabIndex={0}
      onClick={onOpen}
      onKeyDown={(e) => e.key === 'Enter' && onOpen()}
      className="cursor-pointer rounded-lg border border-line bg-white p-2.5 shadow-sm transition hover:border-brand-300 hover:shadow-md focus-visible:outline-2 focus-visible:outline-brand-500"
    >
      <div className="mb-1 flex items-center gap-2">
        <SourceChip source={task.source} />
        <span className="text-[11px] text-ink-400">{task.id}</span>
        <span className="ml-auto">
          <RequesterAvatar task={task} />
        </span>
      </div>
      <div className="line-clamp-2 text-[13px] leading-snug font-medium text-ink-900">{task.title}</div>
      {task.completedAt && <div className="mt-0.5 text-[11px] text-ink-500">Completed · {formatTime(task.completedAt)}</div>}
    </div>
  )
}

/**
 * "By day" view of the Completed tab: one column per day, by the day each task was completed,
 * running up to Today on the right. ‹ › scroll by three days, Today scrolls back.
 */
export function CompletedDayBoard({ tasks, onOpen }: { tasks: Task[]; onOpen: (id: string) => void }) {
  const scroller = useRef<HTMLDivElement>(null)
  const [height, setHeight] = useState(560)
  const today = isoDay(0)
  const dayOf = (t: Task) => (t.completedAt ? toIso(new Date(t.completedAt)) : today)

  const earliest = tasks.reduce((m, t) => (dayOf(t) < m ? dayOf(t) : m), today)
  const span = Math.max(MIN_DAYS, Math.round((Date.parse(today) - Date.parse(earliest)) / 86_400_000) + 3)
  const days = Array.from({ length: span }, (_, i) => isoDay(i - span + 1))

  useLayoutEffect(() => {
    const fit = () => {
      const top = scroller.current?.getBoundingClientRect().top ?? 0
      setHeight(Math.max(420, window.innerHeight - top - 24))
    }
    fit()
    window.addEventListener('resize', fit)
    return () => window.removeEventListener('resize', fit)
  }, [])
  const toToday = (behavior: ScrollBehavior = 'auto') => {
    const el = scroller.current
    if (el) el.scrollTo({ left: el.scrollWidth, behavior })
  }
  // Open on Today (the right end), with earlier days to the left.
  useLayoutEffect(() => toToday(), [span])

  const scrollDays = (dir: -1 | 1) => scroller.current?.scrollBy({ left: dir * (COL_WIDTH + GAP) * 3, behavior: 'smooth' })

  return (
    <section className="mt-8">
      <div className="mb-3 flex items-center gap-2 px-1">
        <h2 className="text-lg font-semibold">Completed</h2>
        <span className="rounded-md bg-surface px-1.5 text-xs font-medium text-ink-500 ring-1 ring-line">{tasks.length}</span>
        <div className="ml-auto flex items-center gap-2">
          <IconButton label="Earlier days" tone="bordered" onClick={() => scrollDays(-1)}>
            <ChevronLeft className="size-4" />
          </IconButton>
          <Button size="sm" onClick={() => toToday('smooth')}>
            Today
          </Button>
          <IconButton label="Later days" tone="bordered" onClick={() => scrollDays(1)}>
            <ChevronRight className="size-4" />
          </IconButton>
        </div>
      </div>

      <div ref={scroller} className="flex snap-x gap-2 overflow-x-auto pb-2" style={{ height }} aria-label="Days">
        {days.map((iso) => {
          const isToday = iso === today
          const done = tasks.filter((t) => dayOf(t) === iso).sort((a, b) => (b.completedAt ?? 0) - (a.completedAt ?? 0))
          return (
            <section
              key={iso}
              style={{ width: COL_WIDTH }}
              className={cn('flex h-full shrink-0 snap-start flex-col rounded-xl p-2', isToday ? 'bg-brand-100/60' : 'bg-surface')}
            >
              <div className="flex items-center gap-2 px-1.5 pt-1 pb-2">
                <span className={cn('text-[13px] font-semibold', isToday ? 'text-brand-700' : 'text-ink-900')}>
                  {colLabel(iso)}
                  {isToday && ' · Today'}
                </span>
                {done.length > 0 && <span className="ml-auto text-xs text-ink-500">{done.length}</span>}
              </div>
              <div className="-mx-1 flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto px-1 pb-1">
                {done.map((t) => (
                  <CompletedCard key={t.id} task={t} onOpen={() => onOpen(t.id)} />
                ))}
                {done.length === 0 && (
                  <div className="flex flex-1 items-start justify-center rounded-lg border border-dashed border-line px-3 pt-6 text-center text-xs text-ink-400">
                    Nothing completed
                  </div>
                )}
              </div>
            </section>
          )
        })}
      </div>
    </section>
  )
}
