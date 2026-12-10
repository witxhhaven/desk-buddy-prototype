import { useMemo, useState } from 'react'
import type { SourceId, Task } from '../types'
import { statusBucket } from '../lib/agentStatus'
import { deadlineTone, deadlineValue, isoDay } from '../lib/time'
import { getPerson } from '../data/people'

export type SortKey = 'deadline' | 'newest'

export const SORT_LABEL: Record<SortKey, string> = {
  deadline: 'Deadline',
  newest: 'Newest',
}

export const STATUS_OPTIONS = ['Not started', 'Desk Buddy working', 'Needs your review'] as const
export const DEADLINE_OPTIONS = ['Overdue', 'Due today', 'This week', 'No date'] as const

export interface Filters {
  search: string
  sources: SourceId[]
  tags: string[]
  statuses: string[]
  deadlines: string[]
  starred: boolean
}

const EMPTY: Filters = { search: '', sources: [], tags: [], statuses: [], deadlines: [], starred: false }

/** A custom deadline filter is stored in `deadlines` as "on:yyyy-mm-dd". */
export const CUSTOM_PREFIX = 'on:'

function matchDeadline(task: Task, buckets: string[]): boolean {
  return buckets.some((b) => {
    if (b === 'No date') return !task.deadline
    if (b.startsWith(CUSTOM_PREFIX)) return task.deadline === b.slice(CUSTOM_PREFIX.length)
    if (!task.deadline) return false
    if (b === 'Overdue') return deadlineTone(task.deadline) === 'overdue'
    if (b === 'Due today') return task.deadline === isoDay(0)
    if (b === 'This week') return task.deadline >= isoDay(0) && task.deadline <= isoDay(6)
    return false
  })
}

export function useTaskFilters() {
  const [filters, setFilters] = useState<Filters>(EMPTY)
  const [sort, setSort] = useState<SortKey>('newest')

  const active =
    filters.search !== '' ||
    filters.starred ||
    [filters.sources, filters.tags, filters.statuses, filters.deadlines].some((a) => a.length > 0)

  const apply = useMemo(
    () => (tasks: Task[]) => {
      const q = filters.search.trim().toLowerCase()
      const out = tasks.filter((t) => {
        if (q && !`${t.id} ${t.title} ${t.description} ${t.context} ${getPerson(t.requesterId).name}`.toLowerCase().includes(q)) return false
        if (filters.sources.length && !filters.sources.includes(t.source)) return false
        if (filters.tags.length && !filters.tags.includes(t.tag)) return false
        if (filters.statuses.length && !filters.statuses.includes(statusBucket(t))) return false
        if (filters.deadlines.length && !matchDeadline(t, filters.deadlines)) return false
        if (filters.starred && !t.starred) return false
        return true
      })
      const cmp: Record<SortKey, (a: Task, b: Task) => number> = {
        deadline: (a, b) => deadlineValue(a.deadline) - deadlineValue(b.deadline) || Number(b.starred) - Number(a.starred),
        newest: (a, b) => b.foundAt - a.foundAt,
      }
      return [...out].sort(cmp[sort])
    },
    [filters, sort],
  )

  const toggleIn = <K extends 'sources' | 'tags' | 'statuses' | 'deadlines'>(key: K, value: Filters[K][number]) =>
    setFilters((f) => {
      const list = f[key] as string[]
      const next = list.includes(value as string) ? list.filter((v) => v !== value) : [...list, value as string]
      return { ...f, [key]: next }
    })

  return {
    filters,
    setSearch: (search: string) => setFilters((f) => ({ ...f, search })),
    toggleIn,
    /** Pick one custom due date (replaces any earlier one); null removes it. */
    setCustomDeadline: (iso: string | null) =>
      setFilters((f) => ({
        ...f,
        deadlines: [...f.deadlines.filter((d) => !d.startsWith(CUSTOM_PREFIX)), ...(iso ? [CUSTOM_PREFIX + iso] : [])],
      })),
    toggleStarred: () => setFilters((f) => ({ ...f, starred: !f.starred })),
    clear: () => setFilters(EMPTY),
    active,
    sort,
    setSort,
    apply,
  }
}

export type TaskFiltersApi = ReturnType<typeof useTaskFilters>
