import { Check, ChevronDown } from 'lucide-react'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { DEADLINE_TONE_CLASS } from '../../lib/deadline'
import { deadlineTone } from '../../lib/time'
import { cn } from '../../lib/utils'
import { Calendar } from '../ui/Calendar'
import { MenuItem, Popover } from '../ui/Popover'

/** Click-to-edit text (title or description). Commits on blur or Enter, cancels on Escape. */
export function EditableText({
  value,
  onCommit,
  multiline,
  className,
  inputClassName,
  placeholder = 'Add a description…',
}: {
  value: string
  onCommit: (v: string) => void
  multiline?: boolean
  className?: string
  inputClassName?: string
  placeholder?: string
}) {
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(value)
  const ref = useRef<HTMLTextAreaElement & HTMLInputElement>(null)

  useEffect(() => {
    if (editing) {
      ref.current?.focus()
      ref.current?.select()
    }
  }, [editing])

  const commit = () => {
    setEditing(false)
    if (draft.trim() && draft !== value) onCommit(draft.trim())
    else setDraft(value)
  }

  if (!editing) {
    return (
      <button
        type="button"
        onClick={() => {
          setDraft(value)
          setEditing(true)
        }}
        className={cn('-mx-1.5 block w-[calc(100%+12px)] rounded-md px-1.5 text-left hover:bg-surface', className)}
        title="Click to edit"
      >
        {value || <span className="text-ink-400">{placeholder}</span>}
      </button>
    )
  }
  const shared = {
    value: draft,
    onChange: (e: { target: { value: string } }) => setDraft(e.target.value),
    onBlur: commit,
    onKeyDown: (e: { key: string; shiftKey: boolean; preventDefault: () => void }) => {
      if (e.key === 'Escape') {
        setDraft(value)
        setEditing(false)
      }
      if (e.key === 'Enter' && (!multiline || !e.shiftKey)) {
        e.preventDefault()
        commit()
      }
    },
    className: cn(
      '-mx-1.5 w-[calc(100%+12px)] rounded-md border border-brand-400 bg-white px-1.5 ring-2 ring-brand-100 outline-none',
      className,
      inputClassName,
    ),
  }
  return multiline ? <textarea ref={ref} rows={4} {...shared} /> : <input ref={ref} {...shared} />
}

/** "To do ⌄" style inline select used in the Details card (UT-07). */
export function InlineSelect<T extends string>({
  value,
  options,
  onChange,
  render,
  renderValue,
}: {
  value: T
  options: readonly T[]
  onChange: (v: T) => void
  render?: (v: T) => ReactNode
  renderValue?: ReactNode
}) {
  return (
    <Popover
      trigger={(_, toggle) => (
        <button type="button" onClick={toggle} className="-mx-1.5 inline-flex items-center gap-1.5 rounded-md px-1.5 py-0.5 text-sm text-ink-900 hover:bg-surface">
          {renderValue ?? (render ? render(value) : value)}
          <ChevronDown className="size-3.5 text-ink-500" />
        </button>
      )}
    >
      {(close) =>
        options.map((o) => (
          <MenuItem
            key={o}
            selected={o === value}
            icon={<Check className={cn('size-3.5', o !== value && 'invisible')} />}
            onClick={() => {
              onChange(o)
              close()
            }}
          >
            {render ? render(o) : o}
          </MenuItem>
        ))
      }
    </Popover>
  )
}

/** Deadline shown as "Mon 1 Dec ⌄"; opens a native date input. */
export function InlineDate({
  value,
  label,
  onChange,
  colored,
}: {
  value: string | null
  label: string
  onChange: (v: string | null) => void
  /** Colour the date red when overdue, yellow when due within 3 days. */
  colored?: boolean
}) {
  const tone = colored && value ? deadlineTone(value) : null
  return (
    <Popover
      trigger={(_, toggle) => (
        <button
          type="button"
          onClick={toggle}
          className={cn('-mx-1.5 inline-flex items-center gap-1.5 rounded-md px-1.5 py-0.5 text-sm text-ink-900 hover:bg-surface', tone && DEADLINE_TONE_CLASS[tone])}
        >
          {label}
          <ChevronDown className="size-3.5 text-ink-500" />
        </button>
      )}
      align="right"
      panelClassName="p-3"
    >
      {(close) => (
        <Calendar
          value={value}
          onSelect={(iso) => {
            onChange(iso)
            close()
          }}
          onClear={
            value
              ? () => {
                  onChange(null)
                  close()
                }
              : undefined
          }
        />
      )}
    </Popover>
  )
}
