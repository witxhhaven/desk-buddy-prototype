import { File, FileImage, FileSpreadsheet, FileText, Presentation } from 'lucide-react'
import type { ReactNode } from 'react'
import { cn } from '../../lib/utils'
import type { Chip as ChipT, SourceId } from '../../types'
import { SOURCE_LABEL } from '../../data/sources'
import { SourceIcon } from './SourceIcon'

const TONES: Record<NonNullable<ChipT['tone']>, string> = {
  brand: 'bg-brand-50 text-brand-700',
  green: 'bg-green-50 text-green-700',
  amber: 'bg-amber-50 text-amber-800',
  neutral: 'bg-surface text-ink-700 border border-line',
}

/** Small rounded label used for activity diffs ("Status · To do → Completed"). */
export function Chip({ tone = 'neutral', children, className }: { tone?: ChipT['tone']; children: ReactNode; className?: string }) {
  return (
    <span className={cn('inline-flex items-center gap-1 rounded px-2 py-0.5 text-xs font-medium', TONES[tone], className)}>
      {children}
    </span>
  )
}

export function SourceChip({ source, className }: { source: SourceId; className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex shrink-0 items-center gap-1 rounded bg-surface px-1.5 py-px text-xs whitespace-nowrap text-ink-500 ring-1 ring-line ring-inset',
        className,
      )}
    >
      <SourceIcon source={source} className="size-3" />
      {SOURCE_LABEL[source]}
    </span>
  )
}

/** Icon and tint for a file chip, from the extension in its name. */
function fileIcon(name: string) {
  const ext = name.toLowerCase().match(/\.([a-z0-9]+)$/)?.[1] ?? ''
  if (['xlsx', 'xls', 'csv'].includes(ext)) return { Icon: FileSpreadsheet, tint: 'text-green-700' }
  if (['docx', 'doc'].includes(ext)) return { Icon: FileText, tint: 'text-sky-700' }
  if (['pptx', 'ppt'].includes(ext)) return { Icon: Presentation, tint: 'text-orange-600' }
  if (ext === 'pdf') return { Icon: FileText, tint: 'text-red-600' }
  if (['png', 'jpg', 'jpeg', 'gif'].includes(ext)) return { Icon: FileImage, tint: 'text-fuchsia-700' }
  return { Icon: File, tint: 'text-ink-500' }
}

export function FileChip({
  name,
  suffix,
  className,
  onClick,
}: {
  name: string
  suffix?: string
  className?: string
  /** Makes the chip a button that opens the file preview. */
  onClick?: () => void
}) {
  const { Icon, tint } = fileIcon(name)
  const icon = <Icon className={cn('size-3.5 shrink-0', tint)} aria-hidden />
  if (onClick) {
    return (
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation()
          onClick()
        }}
        title={`Preview ${name}`}
        className={cn(
          'group/file inline-flex items-center gap-1.5 rounded-md bg-white py-1 pr-2.5 pl-2 text-xs text-ink-700 ring-1 ring-line ring-inset transition-colors hover:bg-brand-50 hover:text-brand-700 hover:underline hover:ring-brand-200',
          className,
        )}
      >
        {icon}
        {name}
        {suffix && <span className="text-ink-500">· {suffix}</span>}
      </button>
    )
  }
  return (
    <span className={cn('inline-flex items-center gap-1.5 rounded-md bg-surface py-1 pr-2.5 pl-2 text-xs text-ink-700 ring-1 ring-line ring-inset', className)}>
      {icon}
      {name}
      {suffix && <span className="text-ink-500">· {suffix}</span>}
    </span>
  )
}

/** "● Connected" style status pill. */
export function StatusPill({ tone, children }: { tone: 'green' | 'red' | 'amber' | 'neutral'; children: ReactNode }) {
  const map = {
    green: 'bg-green-50 text-green-700 ring-green-200',
    red: 'bg-red-50 text-red-700 ring-red-200',
    amber: 'bg-amber-50 text-amber-800 ring-amber-200',
    neutral: 'bg-surface text-ink-500 ring-line',
  }
  const dot = { green: 'bg-green-500', red: 'bg-red-500', amber: 'bg-amber-500', neutral: 'bg-ink-300' }
  return (
    <span className={cn('inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-xs font-medium ring-1 ring-inset', map[tone])}>
      <span className={cn('size-1.5 rounded-full', dot[tone])} />
      {children}
    </span>
  )
}

export function CountBadge({ children, tone = 'brand' }: { children: ReactNode; tone?: 'brand' | 'neutral' }) {
  return (
    <span
      className={cn(
        'inline-flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-[11px] font-semibold',
        tone === 'brand' ? 'bg-brand-600 text-white' : 'bg-surface text-ink-500 ring-1 ring-line',
      )}
    >
      {children}
    </span>
  )
}
