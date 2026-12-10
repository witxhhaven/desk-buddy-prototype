import { CalendarDays, ChevronLeft, ChevronRight } from 'lucide-react'
import { useState } from 'react'
import { DEMO_DATE, formatDay, toIso } from '../../lib/time'
import { cn } from '../../lib/utils'
import { Popover } from './Popover'

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
const WEEKDAYS = ['S', 'M', 'T', 'W', 'T', 'F', 'S']

const parse = (iso: string) => {
  const [y, m, d] = iso.split('-').map(Number)
  return new Date(y, m - 1, d)
}

/**
 * Month calendar. ‹ › (or the ← → keys) only move between months; nothing is
 * committed until a day, Today or Clear is clicked.
 */
export function Calendar({
  value,
  onSelect,
  onClear,
  min,
}: {
  value: string | null
  onSelect: (iso: string) => void
  onClear?: () => void
  /** Earliest selectable day (yyyy-mm-dd). */
  min?: string
}) {
  const start = value ? parse(value) : DEMO_DATE
  const [view, setView] = useState({ y: start.getFullYear(), m: start.getMonth() })
  const shift = (delta: number) =>
    setView((v) => {
      const d = new Date(v.y, v.m + delta, 1)
      return { y: d.getFullYear(), m: d.getMonth() }
    })

  const first = new Date(view.y, view.m, 1)
  const gridStart = new Date(view.y, view.m, 1 - first.getDay())
  const days = Array.from({ length: 42 }, (_, i) => new Date(gridStart.getFullYear(), gridStart.getMonth(), gridStart.getDate() + i))
  const today = toIso(DEMO_DATE)

  return (
    <div
      className="w-[264px] outline-none"
      tabIndex={-1}
      onKeyDown={(e) => {
        if (e.key === 'ArrowLeft') {
          e.preventDefault()
          shift(-1)
        } else if (e.key === 'ArrowRight') {
          e.preventDefault()
          shift(1)
        }
      }}
    >
      <div className="mb-2 flex items-center justify-between">
        <button type="button" aria-label="Previous month" onClick={() => shift(-1)} className="flex size-8 items-center justify-center rounded-md text-ink-700 hover:bg-surface">
          <ChevronLeft className="size-4" />
        </button>
        <span className="text-sm font-semibold text-ink-900" aria-live="polite">
          {MONTHS[view.m]} {view.y}
        </span>
        <button type="button" aria-label="Next month" onClick={() => shift(1)} className="flex size-8 items-center justify-center rounded-md text-ink-700 hover:bg-surface">
          <ChevronRight className="size-4" />
        </button>
      </div>

      <div className="grid grid-cols-7 text-center text-[11px] font-medium text-ink-400">
        {WEEKDAYS.map((d, i) => (
          <span key={i} className="py-1">
            {d}
          </span>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-y-0.5">
        {days.map((d) => {
          const iso = toIso(d)
          const inMonth = d.getMonth() === view.m
          const selected = iso === value
          const disabled = Boolean(min && iso < min)
          return (
            <button
              key={iso}
              type="button"
              disabled={disabled}
              onClick={() => onSelect(iso)}
              aria-pressed={selected}
              aria-label={formatDay(iso)}
              className={cn(
                'mx-auto flex size-8 items-center justify-center rounded-full text-[13px] tabular-nums transition-colors',
                inMonth ? 'text-ink-900' : 'text-ink-300',
                !selected && !disabled && 'hover:bg-brand-50 hover:text-brand-700',
                iso === today && !selected && 'font-semibold text-brand-600 ring-1 ring-brand-200 ring-inset',
                selected && 'bg-brand-600 font-semibold text-white',
                disabled && 'cursor-not-allowed text-ink-300/60 line-through decoration-ink-300/40',
              )}
            >
              {d.getDate()}
            </button>
          )
        })}
      </div>

      <div className="mt-2 flex items-center justify-between border-t border-line pt-2 text-[13px]">
        {onClear ? (
          <button type="button" onClick={onClear} className="rounded px-1.5 py-1 text-ink-500 hover:bg-surface hover:text-ink-900">
            Clear
          </button>
        ) : (
          <span />
        )}
        <button
          type="button"
          onClick={() => onSelect(today)}
          className="rounded px-1.5 py-1 font-medium text-brand-600 hover:bg-brand-50"
        >
          Today
        </button>
      </div>
    </div>
  )
}

/** Form field that looks like a text input and opens the Calendar (replaces the native date picker). */
export function DateField({
  id,
  value,
  onChange,
  min,
  placeholder = 'No deadline',
}: {
  id?: string
  value: string
  onChange: (iso: string) => void
  min?: string
  placeholder?: string
}) {
  return (
    <Popover
      panelClassName="p-3"
      trigger={(open, toggle) => (
        <button
          id={id}
          type="button"
          onClick={toggle}
          aria-expanded={open}
          className={cn(
            'flex h-10 w-full items-center justify-between gap-2 rounded-lg border border-line bg-white px-3 text-left text-sm transition-colors hover:border-ink-300',
            open && 'border-brand-500 ring-2 ring-brand-100',
            value ? 'text-ink-900' : 'text-ink-400',
          )}
        >
          <span className="truncate">{value ? formatDay(value) : placeholder}</span>
          <CalendarDays className="size-4 shrink-0 text-ink-400" />
        </button>
      )}
    >
      {(close) => (
        <Calendar
          value={value || null}
          min={min}
          onSelect={(iso) => {
            onChange(iso)
            close()
          }}
          onClear={
            value
              ? () => {
                  onChange('')
                  close()
                }
              : undefined
          }
        />
      )}
    </Popover>
  )
}
