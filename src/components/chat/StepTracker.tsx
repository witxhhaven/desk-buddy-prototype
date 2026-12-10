import { Check, Circle } from 'lucide-react'
import { getFlow } from '../../data/flows'
import { agentUi } from '../../lib/agentStatus'
import { cn } from '../../lib/utils'
import type { Task } from '../../types'
import { DashedSpinner } from '../ui/Spinner'

type StepState = 'done' | 'active' | 'pending'

/** Live "Working on it · 2 of 3 steps" checklist (BB-06, BB-09). */
export function StepTracker({ task }: { task: Task }) {
  const flow = getFlow(task)
  const { state, step } = task.agent
  const ui = agentUi(task)
  const paused = state === 'review_artifact' || state === 'review_reply'
  const finished = state === 'done' || task.status === 'completed'

  const stepState = (i: number): StepState => {
    if (finished || state === 'review_reply') return 'done'
    if (state === 'drafting') return i < 2 ? 'done' : 'active'
    if (state === 'review_artifact') return i < 2 ? 'done' : 'pending'
    if (i < step) return 'done'
    if (i === step) return 'active'
    return 'pending'
  }

  const header = finished ? `Done · ${flow.steps.length} of ${flow.steps.length} steps` : ui.stepsLabel || 'Not started'

  return (
    <div className="rounded-xl border border-line bg-white px-4 py-3.5">
      <div className={cn('mb-2.5 flex items-center gap-2 text-[13px] font-medium', paused ? 'text-ink-700' : finished ? 'text-green-700' : 'text-brand-600')}>
        {finished ? <Check className="size-3.5" /> : paused ? <Circle className="size-3.5" /> : <DashedSpinner />}
        {header}
      </div>
      <ol className="space-y-2">
        {flow.steps.map((s, i) => {
          const st = stepState(i)
          const label =
            st === 'done' ? s.done : st === 'active' ? s.active : state === 'review_artifact' && s.paused ? s.paused : s.pending
          return (
            <li key={i} className="flex items-center gap-2.5 text-sm">
              {st === 'done' && <Check className="size-4 text-green-600" />}
              {st === 'active' && <DashedSpinner className="mx-px text-brand-600" />}
              {st === 'pending' && <Circle className="size-4 text-ink-300" />}
              <span className={cn(st === 'pending' ? 'text-ink-400' : 'text-ink-900')}>{label}</span>
            </li>
          )
        })}
      </ol>
    </div>
  )
}
