import { ArrowDownUp, CalendarDays, Check, ChevronDown, ChevronLeft, Search, Star } from 'lucide-react'
import { useState } from 'react'
import { SOURCE_LABEL } from '../../data/sources'
import {
  CUSTOM_PREFIX,
  DEADLINE_OPTIONS,
  SORT_LABEL,
  STATUS_OPTIONS,
  type SortKey,
  type TaskFiltersApi,
} from '../../hooks/useTaskFilters'
import { formatDay } from '../../lib/time'
import { cn } from '../../lib/utils'
import { Calendar } from '../ui/Calendar'
import type { SourceId } from '../../types'
import { Button } from '../ui/Button'
import { MenuItem, Popover } from '../ui/Popover'

function FilterDropdown<T extends string>({
  label,
  options,
  selected,
  onToggle,
  render = (v) => v,
}: {
  label: string
  options: readonly T[]
  selected: T[]
  onToggle: (v: T) => void
  render?: (v: T) => string
}) {
  const count = selected.length
  return (
    <Popover
      trigger={(open, toggle) => (
        <button
          type="button"
          onClick={toggle}
          className={cn(
            'inline-flex h-8 items-center gap-1.5 rounded-md border px-3 text-[13px] transition-colors',
            count ? 'border-brand-300 bg-brand-50 text-brand-700' : 'border-line bg-white text-ink-900 hover:border-ink-300',
            open && 'ring-2 ring-brand-100',
          )}
        >
          {label}
          {count > 0 && <span className="rounded bg-brand-600 px-1.5 text-[10px] font-semibold text-white">{count}</span>}
          <ChevronDown className="size-3.5 text-ink-500" />
        </button>
      )}
    >
      {() =>
        options.map((o) => (
          <MenuItem key={o} onClick={() => onToggle(o)} selected={selected.includes(o)} icon={<Check className={cn('size-3.5', !selected.includes(o) && 'invisible')} />}>
            {render(o)}
          </MenuItem>
        ))
      }
    </Popover>
  )
}

/** Deadline presets plus "Custom date…", which swaps the menu for a date picker. */
function DeadlineFilter({ api }: { api: TaskFiltersApi }) {
  const selected = api.filters.deadlines
  const count = selected.length
  return (
    <Popover
      trigger={(open, toggle) => (
        <button
          type="button"
          onClick={toggle}
          className={cn(
            'inline-flex h-8 items-center gap-1.5 rounded-md border px-3 text-[13px] transition-colors',
            count ? 'border-brand-300 bg-brand-50 text-brand-700' : 'border-line bg-white text-ink-900 hover:border-ink-300',
            open && 'ring-2 ring-brand-100',
          )}
        >
          Deadline
          {count > 0 && <span className="rounded bg-brand-600 px-1.5 text-[10px] font-semibold text-white">{count}</span>}
          <ChevronDown className="size-3.5 text-ink-500" />
        </button>
      )}
    >
      {() => <DeadlineMenu api={api} />}
    </Popover>
  )
}

function DeadlineMenu({ api }: { api: TaskFiltersApi }) {
  const selected = api.filters.deadlines
  const custom = selected.find((d) => d.startsWith(CUSTOM_PREFIX))?.slice(CUSTOM_PREFIX.length) ?? null
  const [picking, setPicking] = useState(false)

  if (picking) {
    return (
      <div className="w-[280px]">
        <button
          type="button"
          onClick={() => setPicking(false)}
          className="mb-1 flex items-center gap-1 rounded px-2 py-1 text-xs text-ink-500 hover:bg-surface hover:text-ink-900"
        >
          <ChevronLeft className="size-3.5" /> Deadline
        </button>
        <Calendar
          value={custom}
          onSelect={(iso) => {
            api.setCustomDeadline(iso)
            setPicking(false)
          }}
          onClear={() => {
            api.setCustomDeadline(null)
            setPicking(false)
          }}
        />
      </div>
    )
  }

  return (
    <>
      {DEADLINE_OPTIONS.map((o) => (
        <MenuItem key={o} onClick={() => api.toggleIn('deadlines', o)} selected={selected.includes(o)} icon={<Check className={cn('size-3.5', !selected.includes(o) && 'invisible')} />}>
          {o}
        </MenuItem>
      ))}
      <div className="my-1 border-t border-line" />
      {custom && (
        <MenuItem onClick={() => api.setCustomDeadline(null)} selected icon={<Check className="size-3.5" />}>
          Due {formatDay(custom)}
        </MenuItem>
      )}
      <MenuItem onClick={() => setPicking(true)} icon={<CalendarDays className="size-3.5 text-ink-500" />}>
        {custom ? 'Change date…' : 'Custom date…'}
      </MenuItem>
    </>
  )
}

/** Search, filter dropdowns, Starred toggle, Clear filters and Sort (UT-05). */
export function FilterBar({ api, sources }: { api: TaskFiltersApi; sources: SourceId[] }) {
  const { filters } = api
  return (
    <div className="flex flex-wrap items-center gap-2">
      <label className="relative">
        <Search className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-ink-400" />
        <input
          value={filters.search}
          onChange={(e) => api.setSearch(e.target.value)}
          placeholder="Search tasks"
          className="h-8 w-[150px] rounded-md border border-line pr-3 pl-8 text-[13px] placeholder:text-ink-400 focus:w-[220px] focus:border-brand-500 focus:ring-2 focus:ring-brand-100 focus:outline-none transition-[width]"
        />
      </label>
      <FilterDropdown label="Source" options={sources} selected={filters.sources} onToggle={(v) => api.toggleIn('sources', v)} render={(v) => SOURCE_LABEL[v]} />
      <FilterDropdown label="Status" options={STATUS_OPTIONS} selected={filters.statuses as (typeof STATUS_OPTIONS)[number][]} onToggle={(v) => api.toggleIn('statuses', v)} />
      <DeadlineFilter api={api} />
      <button
        type="button"
        onClick={api.toggleStarred}
        aria-pressed={filters.starred}
        className={cn(
          'inline-flex h-8 items-center gap-1.5 rounded-md border px-3 text-[13px]',
          filters.starred ? 'border-amber-300 bg-amber-50 text-amber-800' : 'border-line bg-white hover:border-ink-300',
        )}
      >
        <Star className={cn('size-3.5', filters.starred ? 'fill-amber-400 text-amber-500' : 'text-ink-500')} />
        Starred
      </button>
      <Button variant="ghost" size="sm" onClick={api.clear} disabled={!api.active} className="text-ink-700">
        Clear filters
      </Button>

      <div className="ml-auto">
        <Popover
          align="right"
          trigger={(_, toggle) => (
            <Button size="sm" onClick={toggle} icon={<ArrowDownUp className="size-3.5" />} iconRight={<ChevronDown className="size-3.5 text-ink-500" />}>
              Sort: {SORT_LABEL[api.sort]}
            </Button>
          )}
        >
          {(close) =>
            (Object.keys(SORT_LABEL) as SortKey[]).map((k) => (
              <MenuItem
                key={k}
                selected={api.sort === k}
                icon={<Check className={cn('size-3.5', api.sort !== k && 'invisible')} />}
                onClick={() => {
                  api.setSort(k)
                  close()
                }}
              >
                {SORT_LABEL[k]}
              </MenuItem>
            ))
          }
        </Popover>
      </div>
    </div>
  )
}
