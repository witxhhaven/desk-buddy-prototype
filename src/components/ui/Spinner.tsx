import { cn } from '../../lib/utils'

export function Spinner({ className }: { className?: string }) {
  return (
    <span
      aria-hidden
      className={cn('inline-block size-3.5 animate-spin rounded-full border-2 border-current border-r-transparent', className)}
    />
  )
}

/** Dashed spinning ring used for "Working on it" states in the step tracker. */
export function DashedSpinner({ className }: { className?: string }) {
  return (
    <span
      aria-hidden
      className={cn('inline-block size-3.5 animate-[spin_2s_linear_infinite] rounded-full border-2 border-dashed border-current', className)}
    />
  )
}

export function ProgressBar({ value, className }: { value: number; className?: string }) {
  return (
    <div className={cn('h-2 w-full overflow-hidden rounded-full bg-line', className)} role="progressbar" aria-valuenow={Math.round(value * 100)} aria-valuemin={0} aria-valuemax={100}>
      <div className="h-full rounded-full bg-brand-600 transition-[width] duration-500 ease-out" style={{ width: `${Math.min(100, value * 100)}%` }} />
    </div>
  )
}
