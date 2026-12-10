import { Sparkle } from 'lucide-react'
import { cn } from '../../lib/utils'

const SIZES = { xs: 'size-5 text-[9px]', sm: 'size-6 text-[10px]', md: 'size-8 text-xs' }

export function Avatar({ initials, size = 'sm', className }: { initials: string; size?: keyof typeof SIZES; className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex shrink-0 items-center justify-center rounded-full bg-ink-300/40 font-semibold text-ink-700',
        SIZES[size],
        className,
      )}
    >
      {initials}
    </span>
  )
}

/** Desk's own avatar in the activity timeline: a sparkle in a soft brand circle. */
export function DeskAvatar({ size = 'sm' }: { size?: keyof typeof SIZES }) {
  return (
    <span className={cn('inline-flex shrink-0 items-center justify-center rounded-full bg-brand-50 text-brand-600 ring-2 ring-white', SIZES[size])}>
      <Sparkle className="size-3 fill-current" aria-hidden />
    </span>
  )
}
