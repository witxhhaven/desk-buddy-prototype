import { Calendar, Hash, Mail, MessagesSquare, NotebookPen, PenLine } from 'lucide-react'
import type { SourceId } from '../../types'

const ICONS = {
  outlook: Mail,
  teams: MessagesSquare,
  slack: Hash,
  calendar: Calendar,
  'meeting-notes': NotebookPen,
  manual: PenLine,
} as const

export function SourceIcon({ source, className }: { source: SourceId; className?: string }) {
  const Icon = ICONS[source]
  return <Icon className={className} aria-hidden />
}

/** Square tile used in the source lists (onboarding and Scan settings). */
export function SourceTile({ source }: { source: SourceId }) {
  const tint: Record<SourceId, string> = {
    outlook: 'bg-sky-50 text-sky-700',
    teams: 'bg-indigo-50 text-indigo-700',
    slack: 'bg-fuchsia-50 text-fuchsia-700',
    calendar: 'bg-amber-50 text-amber-700',
    'meeting-notes': 'bg-emerald-50 text-emerald-700',
    manual: 'bg-surface text-ink-500',
  }
  return (
    <span className={`flex size-7 shrink-0 items-center justify-center rounded-md ${tint[source]}`}>
      <SourceIcon source={source} className="size-4" />
    </span>
  )
}
