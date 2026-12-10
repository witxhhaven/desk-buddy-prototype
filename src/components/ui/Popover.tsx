import { useEffect, useRef, useState, type ReactNode } from 'react'
import { cn } from '../../lib/utils'

/**
 * Minimal anchored popover. `trigger` gets an open flag and a toggle function;
 * it closes on outside click or Escape.
 */
export function Popover({
  trigger,
  children,
  align = 'left',
  className,
  panelClassName,
}: {
  trigger: (open: boolean, toggle: () => void) => ReactNode
  children: (close: () => void) => ReactNode
  align?: 'left' | 'right'
  className?: string
  panelClassName?: string
}) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const onDown = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('mousedown', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  return (
    <div ref={ref} className={cn('relative', className)}>
      {trigger(open, () => setOpen((o) => !o))}
      {open && (
        <div
          className={cn(
            'absolute top-full z-40 mt-1.5 min-w-48 animate-pop-in rounded-lg border border-line bg-white p-1 shadow-lg shadow-black/5',
            align === 'right' ? 'right-0' : 'left-0',
            panelClassName,
          )}
        >
          {children(() => setOpen(false))}
        </div>
      )}
    </div>
  )
}

export function MenuItem({
  children,
  onClick,
  selected,
  description,
  icon,
  disabled,
}: {
  children: ReactNode
  onClick: () => void
  selected?: boolean
  description?: string
  icon?: ReactNode
  disabled?: boolean
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className={cn(
        'flex w-full items-start gap-2.5 rounded-md px-2.5 py-1.5 text-left text-[13px] text-ink-900 hover:bg-surface disabled:opacity-40',
        selected && 'bg-brand-50 text-brand-700 hover:bg-brand-50',
      )}
    >
      {icon && <span className="mt-0.5 text-ink-500">{icon}</span>}
      <span className="flex-1">
        <span className="block">{children}</span>
        {description && <span className="block text-xs text-ink-500">{description}</span>}
      </span>
    </button>
  )
}
