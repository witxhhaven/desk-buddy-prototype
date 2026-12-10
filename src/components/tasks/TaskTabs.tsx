import type { ReactNode } from 'react'
import { cn } from '../../lib/utils'

export type TaskTab = 'mine' | 'completed'

export function TaskTabs({ tab, onChange, openCount }: { tab: TaskTab; onChange: (t: TaskTab) => void; openCount: number }) {
  const item = (id: TaskTab, label: ReactNode) => (
    <button
      type="button"
      role="tab"
      aria-selected={tab === id}
      onClick={() => onChange(id)}
      className={cn(
        '-mb-px border-b-2 px-1 pb-2.5 text-[15px] transition-colors',
        tab === id ? 'border-brand-600 font-medium text-brand-700' : 'border-transparent text-ink-700 hover:text-ink-900',
      )}
    >
      {label}
    </button>
  )
  return (
    <div role="tablist" className="mt-6 flex gap-6 border-b border-line">
      {item(
        'mine',
        <>
          My tasks <span className="ml-1">{openCount}</span>
        </>,
      )}
      {item('completed', 'Completed')}
    </div>
  )
}
