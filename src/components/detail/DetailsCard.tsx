import { ChevronDown } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { getPerson, PEOPLE } from '../../data/people'
import { formatDay, formatDayTime } from '../../lib/time'
import { cn } from '../../lib/utils'
import { useApp } from '../../store/appStore'
import type { Task } from '../../types'
import { TAGS } from '../../data/sources'
import { Avatar } from '../ui/Avatar'
import { EditableText, InlineDate, InlineSelect } from './Editable'

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <>
      <dt className="py-1 text-[13px] text-ink-500">{label}</dt>
      <dd className="min-w-0 py-1 text-sm whitespace-nowrap text-ink-900">{children}</dd>
    </>
  )
}

/** Collapsible "Details" card with inline-editable fields (UT-06 / UT-07). */
export function DetailsCard({ task }: { task: Task }) {
  const [open, setOpen] = useState(true)
  const updateTask = useApp((s) => s.updateTask)
  const markDone = useApp((s) => s.markDone)
  const reopen = useApp((s) => s.reopen)

  return (
    <section className="@container rounded-xl border border-line">
      <button type="button" onClick={() => setOpen((o) => !o)} className="flex w-full items-center justify-between px-4 py-3.5" aria-expanded={open}>
        <h3 className="text-[15px] font-semibold">Details</h3>
        <ChevronDown className={cn('size-4 text-ink-500 transition-transform', !open && '-rotate-90')} />
      </button>
      {open && (
        <div className="px-4 pb-4">
          <dl className="grid grid-cols-[110px_minmax(0,1fr)] gap-x-3 gap-y-1 @lg:grid-cols-[100px_minmax(0,1fr)_100px_minmax(0,1fr)]">
            <Field label="Status">
              <InlineSelect
                value={task.status === 'completed' ? 'Completed' : 'To do'}
                options={['To do', 'Completed'] as const}
                onChange={(v) => (v === 'Completed' ? markDone(task.id) : reopen(task.id))}
              />
            </Field>
            <Field label="Deadline">
              <InlineDate
                value={task.deadline}
                label={task.deadline ? formatDay(task.deadline) : 'No date'}
                onChange={(deadline) => updateTask(task.id, { deadline })}
              />
            </Field>
            <Field label="Requested by">
              <InlineSelect
                value={task.requesterId}
                options={PEOPLE.map((p) => p.id)}
                onChange={(requesterId) => updateTask(task.id, { requesterId })}
                render={(id) => {
                  const p = getPerson(id)
                  return (
                    <span className="inline-flex items-center gap-2">
                      <Avatar initials={p.initials} size="xs" />
                      {id === 'me' ? 'Me' : p.shortName}
                    </span>
                  )
                }}
              />
            </Field>
            <Field label="Assigned date">{formatDay(task.assignedDate)}</Field>
            <Field label="Found">{formatDayTime(task.foundAt).replace(' · ', ', ')}</Field>
            <Field label="Tag">
              <InlineSelect value={task.tag || 'None'} options={['None', ...TAGS]} onChange={(v) => updateTask(task.id, { tag: v === 'None' ? '' : v })} />
            </Field>
          </dl>

          <div className="mt-3 border-t border-line pt-3">
            <div className="mb-1.5 text-[13px] text-ink-500">Description</div>
            <EditableText
              multiline
              value={task.description}
              onCommit={(description) => updateTask(task.id, { description })}
              className="py-1 text-sm leading-relaxed text-ink-900"
            />
          </div>
        </div>
      )}
    </section>
  )
}
