import { ArrowUpRight, Check, ChevronDown, SquareCheck } from 'lucide-react'
import { useNavigate } from 'react-router'
import { getPerson } from '../../data/people'
import { agentUi } from '../../lib/agentStatus'
import { formatDay } from '../../lib/time'
import { useApp } from '../../store/appStore'
import type { Task } from '../../types'
import { Button } from '../ui/Button'
import { Popover } from '../ui/Popover'

/** "▢ T042 · Due Mon 1 Dec ⌄" tag that links the chat back to its task (BB-06). */
function TaskTag({ task }: { task: Task }) {
  const navigate = useNavigate()
  const markDone = useApp((s) => s.markDone)
  const ui = agentUi(task)
  const completed = task.status === 'completed'
  return (
    <Popover
      trigger={(_, toggle) => (
        <button type="button" onClick={toggle} className="inline-flex items-center gap-1.5 rounded bg-brand-50 px-1.5 py-0.5 text-xs font-medium text-brand-700 hover:bg-brand-100">
          <SquareCheck className="size-3.5" />
          {task.id} · {completed ? 'Completed' : task.deadline ? `Due ${formatDay(task.deadline)}` : 'No date'}
          <ChevronDown className="size-3" />
        </button>
      )}
      panelClassName="w-80 p-4"
    >
      {(close) => (
        <div>
          <div className="text-xs text-ink-500">Task {task.id}</div>
          <div className="mt-0.5 text-sm font-semibold">{task.title}</div>
          <dl className="mt-3 grid grid-cols-[90px_1fr] gap-y-1 text-[13px]">
            <dt className="text-ink-500">Status</dt>
            <dd>{completed ? 'Completed' : ui.kind === 'review' ? 'Needs your review' : ui.kind === 'busy' ? 'Desk Buddy working' : 'To do'}</dd>
            <dt className="text-ink-500">Requested by</dt>
            <dd>{getPerson(task.requesterId).name}</dd>
            <dt className="text-ink-500">Deadline</dt>
            <dd>{task.deadline ? formatDay(task.deadline) : 'No date'}</dd>
          </dl>
          <div className="mt-4 flex gap-2">
            <Button size="sm" icon={<ArrowUpRight className="size-3.5" />} onClick={() => navigate(`/tasks?task=${task.id}`)}>
              Open task
            </Button>
            {!completed && (
              <Button
                size="sm"
                icon={<Check className="size-3.5" />}
                onClick={() => {
                  markDone(task.id)
                  close()
                }}
              >
                Mark as done
              </Button>
            )}
          </div>
        </div>
      )}
    </Popover>
  )
}

export function ChatHeader({ title, task }: { title: string; task?: Task }) {
  return (
    <header className="sticky top-0 z-10 border-b border-line bg-white/95 px-7 py-4 backdrop-blur">
      <h1 className="text-lg font-semibold">{title}</h1>
      <div className="mt-1 flex items-center gap-2 text-[13px] text-ink-500">
        My AI Assistant
        {task && <TaskTag task={task} />}
      </div>
    </header>
  )
}
