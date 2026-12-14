import { Calendar, Hash, Mail, MessagesSquare, NotebookPen, PenLine } from 'lucide-react'
import type { SourceId } from '../../types'

const ICONS = {
  outlook: Mail,
  teams: MessagesSquare,
  google: Mail,
  slack: Hash,
  calendar: Calendar,
  'meeting-notes': NotebookPen,
  manual: PenLine,
} as const

/** Google "G" mark in its own colours (lucide has no Google icon). */
function GoogleIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden>
      <path fill="#4285F4" d="M22.6 12.2c0-.8-.1-1.5-.2-2.2H12v4.2h5.9a5 5 0 0 1-2.2 3.3v2.7h3.6c2.1-1.9 3.3-4.8 3.3-8z" />
      <path fill="#34A853" d="M12 23c3 0 5.5-1 7.3-2.7l-3.6-2.8c-1 .7-2.2 1.1-3.7 1.1-2.9 0-5.3-1.9-6.2-4.5H2.1v2.8A11 11 0 0 0 12 23z" />
      <path fill="#FBBC05" d="M5.8 14.1a6.6 6.6 0 0 1 0-4.2V7.1H2.1a11 11 0 0 0 0 9.8l3.7-2.8z" />
      <path fill="#EA4335" d="M12 5.4c1.6 0 3.1.6 4.2 1.6l3.2-3.2A11 11 0 0 0 2.1 7.1l3.7 2.8C6.7 7.3 9.1 5.4 12 5.4z" />
    </svg>
  )
}

export function SourceIcon({ source, className }: { source: SourceId; className?: string }) {
  if (source === 'google') return <GoogleIcon className={className} />
  const Icon = ICONS[source]
  return <Icon className={className} aria-hidden />
}

/** Square tile used in the source lists (onboarding and Scan settings). */
export function SourceTile({ source }: { source: SourceId }) {
  const tint: Record<SourceId, string> = {
    outlook: 'bg-sky-50 text-sky-700',
    teams: 'bg-indigo-50 text-indigo-700',
    google: 'bg-white ring-1 ring-line ring-inset',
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
