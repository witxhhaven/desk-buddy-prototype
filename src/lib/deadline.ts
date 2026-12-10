import type { DeadlineTone } from './time'

/** Deadline colours: red when overdue, yellow when due within 3 days. */
export const DEADLINE_TONE_CLASS: Record<DeadlineTone, string> = {
  overdue: 'text-red-600',
  soon: 'text-yellow-600',
  normal: 'text-ink-900',
  none: 'text-ink-400',
}
