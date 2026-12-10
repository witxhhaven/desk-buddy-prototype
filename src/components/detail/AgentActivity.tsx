import { Sparkle, X } from 'lucide-react'
import { useNavigate } from 'react-router'
import { getFlow, getReply } from '../../data/flows'
import { agentUi } from '../../lib/agentStatus'
import { useApp } from '../../store/appStore'
import type { Task } from '../../types'
import { ArtifactIcon, Summary } from '../chat/ArtifactPreview'
import { DraftReplyCard } from '../chat/DraftReplyCard'
import { TaskFileChip } from '../files/TaskFileChip'
import { Button } from '../ui/Button'
import { Chip } from '../ui/Chip'
import { DashedSpinner } from '../ui/Spinner'

/** Body of the live "Desk …" timeline item; it changes with the agent state (UT-07, BB-08, BB-10, BB-12). */
export function agentHeadline(task: Task): string {
  const flow = getFlow(task)
  switch (task.agent.state) {
    case 'working':
      return 'is working on this'
    case 'drafting':
      return 'is drafting'
    case 'review_artifact':
      return `needs you to review the ${flow.artifactNoun}`
    case 'review_reply':
      return `drafted your reply to ${getReply(task, flow).to} · waiting for your review`
    case 'done':
      return 'has done the task'
    default:
      return 'was assigned this task'
  }
}

export function AgentActivityBody({ task }: { task: Task }) {
  const navigate = useNavigate()
  const sendAndComplete = useApp((s) => s.sendAndComplete)
  const approve = useApp((s) => s.approveArtifact)
  const editReply = useApp((s) => s.editReply)
  const flow = getFlow(task)
  const ui = agentUi(task)
  const openChat = () => task.agent.chatId && navigate(`/chat/${task.agent.chatId}`)

  if (task.status === 'completed' && task.agent.state !== 'done') {
    return <Chip tone="neutral">Stopped · task marked as done</Chip>
  }

  switch (task.agent.state) {
    case 'working':
    case 'drafting':
      return (
        <div className="space-y-2.5">
          <Chip tone="brand">
            <DashedSpinner className="size-3" /> {ui.stepsLabel}
          </Chip>
          <div>
            <Button size="sm" onClick={openChat}>
              Open chat
            </Button>
          </div>
        </div>
      )
    case 'review_artifact':
      return (
        <div className="space-y-2.5">
          <Chip tone="amber">
            <span className="size-1.5 rounded-full bg-amber-500" /> Needs your review
          </Chip>
          <div className="rounded-xl border border-line p-4">
            <div className="mb-2 flex items-center gap-2 text-[13px]">
              <ArtifactIcon artifact={flow.artifact} />
              <TaskFileChip task={task} name={flow.artifact.fileName} prefer="desk" className="text-[13px] font-medium" />
            </div>
            <Summary summary={flow.artifactSummary} />
            <div className="mt-3 text-[13px] font-semibold">Please confirm:</div>
            <ol className="mt-1 list-decimal space-y-1 pl-5 text-[13px] text-ink-700">
              {flow.questions.map((q) => (
                <li key={q}>{q}</li>
              ))}
            </ol>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <Button variant="primary" size="sm" onClick={() => approve(task.id)}>
                {flow.approveLabel}
              </Button>
              <Button size="sm" onClick={openChat}>
                Request changes in chat
              </Button>
            </div>
          </div>
        </div>
      )
    case 'review_reply':
      return (
        <div className="space-y-2.5">
          <Chip tone="amber">
            <span className="size-1.5 rounded-full bg-amber-500" /> Needs your review
          </Chip>
          <DraftReplyCard
            task={task}
            reply={getReply(task, flow)}
            onEdit={flow.singleReview ? undefined : (body) => editReply(task.id, body)}
            actions={
              <>
                <Button variant="primary" size="sm" onClick={() => sendAndComplete(task.id)}>
                  Send and Mark as Complete
                </Button>
                <Button size="sm" onClick={openChat}>
                  Review in chat
                </Button>
              </>
            }
          />
        </div>
      )
    case 'done':
      return (
        <Button size="sm" onClick={openChat}>
          View in chat
        </Button>
      )
    default:
      return null
  }
}

/** Dismissible "Desk Agent can help with …" banner on agent-found tasks (UT-06). */
export function SuggestionBanner({ task }: { task: Task }) {
  const ask = useApp((s) => s.askDeskBuddy)
  const dismiss = useApp((s) => s.dismissSuggestion)
  const flow = getFlow(task)
  return (
    <div className="flex items-center gap-3 rounded-xl border border-brand-200 bg-brand-50/60 px-4 py-3">
      <Sparkle className="size-4 shrink-0 fill-brand-600 text-brand-600" />
      <p className="flex-1 text-[13px] text-brand-800">Desk Agent can help with {flow.suggestion}</p>
      <button
        type="button"
        className="text-[13px] font-medium text-brand-700 underline underline-offset-2 hover:text-brand-800"
        onClick={() => ask(task.id)}
      >
        Ask Desk Buddy
      </button>
      <button type="button" aria-label="Dismiss suggestion" onClick={() => dismiss(task.id)} className="rounded p-0.5 text-brand-600 hover:bg-brand-100">
        <X className="size-4" />
      </button>
    </div>
  )
}
