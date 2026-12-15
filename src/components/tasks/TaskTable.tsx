import { ArrowDown, Check, Sparkles, Star, Trash2 } from 'lucide-react'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { cn } from '../../lib/utils'
import { useApp } from '../../store/appStore'
import type { Task } from '../../types'
import { Button, IconButton } from '../ui/Button'
import { Checkbox } from '../ui/Checkbox'
import { ROW_GRID, TaskRow } from './TaskRow'

export interface Selection {
  ids: Set<string>
  set: (id: string, on: boolean) => void
  setAll: (ids: string[], on: boolean) => void
  clear: () => void
}

/** Bulk actions bar shown above the column header when rows are selected (BB-21). */
export function BulkActionBar({
  count,
  onAsk,
  onDone,
  onDelete,
  onClear,
  showAgentActions,
  allStarred,
  onStar,
}: {
  count: number
  /** Every selected task is already starred, so the button unstars them. */
  allStarred: boolean
  onStar: () => void
  onAsk: () => void
  onDone: () => void
  onDelete: () => void
  onClear: () => void
  showAgentActions: boolean
}) {
  return (
    <div className="flex animate-fade-in flex-wrap items-center gap-3 rounded-t-lg border-b-2 border-brand-200 bg-brand-100/60 px-4 py-2">
      <span className="text-[13px] font-semibold text-ink-900">{count} selected</span>
      <Button variant="link" size="sm" onClick={onClear}>
        Clear selection
      </Button>
      <div className="ml-auto flex items-center gap-3">
        <IconButton label={allStarred ? 'Unstar selected' : 'Star selected'} tone="bordered" onClick={onStar}>
          <Star className={cn('size-4', allStarred ? 'fill-amber-400 text-amber-500' : 'text-ink-500')} />
        </IconButton>
        {showAgentActions && (
          <>
            <Button size="sm" variant="agent" onClick={onAsk} icon={<Sparkles className="size-3.5" />}>
              Draft with Desk
            </Button>
            <IconButton label="Mark selected as done" tone="bordered" onClick={onDone}>
              <Check className="size-4" />
            </IconButton>
          </>
        )}
        <IconButton label="Delete selected" tone="bordered" className="text-red-600" onClick={onDelete}>
          <Trash2 className="size-4" />
        </IconButton>
      </div>
    </div>
  )
}

export function TaskTable({
  title,
  subtitle,
  tasks,
  selection,
  onOpen,
  onBulkAsk,
  onBulkDone,
  onBulkDelete,
  empty,
  deadlineLabel = 'Deadline',
  sortedByDeadline = false,
}: {
  title: string
  subtitle?: string
  tasks: Task[]
  selection: Selection
  onOpen: (id: string) => void
  onBulkAsk: () => void
  onBulkDone: () => void
  onBulkDelete: () => void
  empty: ReactNode
  deadlineLabel?: string
  /** Show the sort arrow on the Deadline header only when the list is sorted by it. */
  sortedByDeadline?: boolean
}) {
  const ids = tasks.map((t) => t.id)
  const selectedHere = ids.filter((id) => selection.ids.has(id))
  const all = ids.length > 0 && selectedHere.length === ids.length
  const some = selectedHere.length > 0 && !all
  const isOpenList = tasks.every((t) => t.status === 'todo')
  const setStarred = useApp((s) => s.setStarred)
  const allStarred = selectedHere.length > 0 && tasks.filter((t) => selection.ids.has(t.id)).every((t) => t.starred)

  // Once the header is pinned, its rounded top corners would let rows show through, so it squares off.
  const tableRef = useRef<HTMLDivElement>(null)
  const headRef = useRef<HTMLDivElement>(null)
  const [stuck, setStuck] = useState(false)
  useEffect(() => {
    const scroller = tableRef.current?.closest('main')
    if (!scroller) return
    const check = () => {
      const table = tableRef.current?.getBoundingClientRect()
      const head = headRef.current?.getBoundingClientRect()
      if (table && head) setStuck(head.top - table.top > 1)
    }
    check()
    scroller.addEventListener('scroll', check, { passive: true })
    return () => scroller.removeEventListener('scroll', check)
  }, [])

  return (
    <section className="mt-8">
      <div className="mb-3 flex items-center gap-2 px-1">
        <h2 className="text-lg font-semibold">{title}</h2>
        <span className="rounded-md bg-surface px-1.5 text-xs font-medium text-ink-500 ring-1 ring-line">{tasks.length}</span>
        {subtitle && <span className="text-[13px] text-ink-500">{subtitle}</span>}
      </div>

      <div ref={tableRef} className="@container rounded-lg border border-line" role="table" aria-label={title}>
        {/* Bulk bar and column header stay pinned below the pinned filter bar while the rows scroll. */}
        <div
          ref={headRef}
          className={cn(
            'sticky top-[calc(53px+var(--filters-h,0px))] z-20 bg-white lg:top-[var(--filters-h,0px)]',
            stuck ? '-mx-px border-x border-line' : 'rounded-t-lg',
          )}
        >
        {selectedHere.length > 0 && (
          <BulkActionBar
            count={selectedHere.length}
            showAgentActions={isOpenList}
            onAsk={onBulkAsk}
            onDone={onBulkDone}
            onDelete={onBulkDelete}
            onClear={selection.clear}
            allStarred={allStarred}
            onStar={() => setStarred(selectedHere, !allStarred)}
          />
        )}
        <div
          role="row"
          className={cn(ROW_GRID, 'border-b border-line bg-surface py-2 pr-3 text-[11px] font-semibold tracking-wide text-ink-500 uppercase', selectedHere.length === 0 && !stuck && 'rounded-t-lg')}
        >
          <div className="flex justify-center">
            <Checkbox checked={all} indeterminate={some} onChange={(on) => selection.setAll(ids, on)} label="Select all" />
          </div>
          <span />
          <span>Task</span>
          <span className="hidden items-center gap-1 @min-[680px]:flex">
            {deadlineLabel} {sortedByDeadline && <ArrowDown className="size-3" />}
          </span>
          <span className="hidden @min-[680px]:block">From</span>
          <span className="hidden @min-[680px]:block" />
        </div>
        </div>
        {tasks.length === 0 ? (
          <div className="px-6 py-14 text-center">{empty}</div>
        ) : (
          tasks.map((t) => (
            <TaskRow key={t.id} task={t} selected={selection.ids.has(t.id)} onSelect={(on) => selection.set(t.id, on)} onOpen={() => onOpen(t.id)} />
          ))
        )}
      </div>
    </section>
  )
}
