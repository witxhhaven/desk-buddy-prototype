import { Check, Sparkle } from 'lucide-react'
import { Link } from 'react-router'
import { getFlow, getReply } from '../../data/flows'
import { formatTime } from '../../lib/time'
import { cn } from '../../lib/utils'
import { useApp } from '../../store/appStore'
import type { ChatMessage, Task } from '../../types'
import { Button } from '../ui/Button'
import { ArtifactPreview } from './ArtifactPreview'
import { DraftReplyCard } from './DraftReplyCard'
import { StepTracker } from './StepTracker'

export function UserBubble({ text, onBehalf, task }: { text: string; onBehalf?: boolean; task?: Task }) {
  return (
    <div className="flex flex-col items-end">
      <div className="max-w-[78%] rounded-2xl bg-surface px-5 py-3.5 text-[15px] leading-relaxed whitespace-pre-line text-ink-900">{text}</div>
      {onBehalf && task && (
        <div className="mt-2 flex items-center gap-1.5 pr-2 text-xs text-ink-500">
          <Sparkle className="size-3 fill-ink-900 text-ink-900" />
          Sent on your behalf by Desk · from task {task.id} ·
          <Link to={`/tasks?task=${task.id}`} className="font-medium text-brand-600 hover:underline">
            {task.title}
          </Link>
        </div>
      )}
    </div>
  )
}

export function AssistantText({ text }: { text: string }) {
  return <p className="text-[15px] leading-relaxed text-ink-900">{text}</p>
}

export function TypingIndicator() {
  return (
    <div className="flex items-center gap-1 py-1" aria-label="Desk is working">
      {[0, 1, 2].map((i) => (
        <span key={i} className="size-1.5 animate-bounce rounded-full bg-ink-300" style={{ animationDelay: `${i * 120}ms` }} />
      ))}
    </div>
  )
}

/** Artifact + "Please confirm:" + Approve / Request changes (BB-09). */
function ArtifactReviewBlock({ task, onRequestChanges }: { task: Task; onRequestChanges: () => void }) {
  const approve = useApp((s) => s.approveArtifact)
  const flow = getFlow(task)
  const awaiting = task.agent.state === 'review_artifact' && task.status === 'todo'
  return (
    <div className="space-y-4">
      <ArtifactPreview artifact={flow.artifact} />
      <div>
        <div className="mb-1.5 text-[15px] font-semibold">Please confirm:</div>
        <ol className="list-decimal space-y-1.5 pl-5 text-[15px] leading-relaxed">
          {flow.questions.map((q) => (
            <li key={q}>{q}</li>
          ))}
        </ol>
      </div>
      {awaiting ? (
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="primary" onClick={() => approve(task.id)}>
            {flow.approveLabel}
          </Button>
          <Button onClick={onRequestChanges}>Request changes</Button>
          <span className="text-[13px] text-ink-400">or reply below to tell Desk what to change</span>
        </div>
      ) : (
        task.agent.artifactApprovedAt && (
          <div className="flex items-center gap-1.5 text-[13px] text-green-700">
            <Check className="size-4" /> Approved by you · {formatTime(task.agent.artifactApprovedAt)}
          </div>
        )
      )}
    </div>
  )
}

/** Draft reply + "Send and Mark as Done" (BB-11). Only the latest version is actionable. */
function ReplyDraftBlock({ task, latest }: { task: Task; latest: boolean }) {
  const send = useApp((s) => s.sendAndComplete)
  const editReply = useApp((s) => s.editReply)
  const awaiting = latest && task.agent.state === 'review_reply' && task.status === 'todo'
  return (
    <div className="space-y-3">
      <DraftReplyCard
        task={task}
        reply={getReply(task)}
        superseded={!latest}
        attachmentSuffix={task.agent.artifactApprovedAt ? 'approved by you' : undefined}
        onEdit={awaiting ? (body) => editReply(task.id, body) : undefined}
      />
      {awaiting && (
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="primary" onClick={() => send(task.id)}>
            Send and Mark as Done
          </Button>
          <span className="text-[13px] text-ink-400">or reply below to change the wording</span>
        </div>
      )}
    </div>
  )
}

export function MessageView({
  message,
  task,
  isLatestDraft,
  onRequestChanges,
}: {
  message: ChatMessage
  task?: Task
  isLatestDraft: boolean
  onRequestChanges: () => void
}) {
  switch (message.kind) {
    case 'user':
      return <UserBubble text={message.text} onBehalf={message.onBehalf} task={task} />
    case 'assistant':
      return <AssistantText text={message.text} />
    case 'tracker':
      return task ? <StepTracker task={task} /> : null
    case 'artifact_review':
      return task ? <ArtifactReviewBlock task={task} onRequestChanges={onRequestChanges} /> : null
    case 'reply_draft':
      return task ? <ReplyDraftBlock task={task} latest={isLatestDraft} /> : null
    case 'note':
      return (
        <div className={cn('flex items-center gap-1.5 text-[13px]', message.tone === 'green' ? 'text-green-700' : 'text-ink-500')}>
          <Check className="size-4" />
          {message.text}
          {task && (
            <Link to={`/tasks?task=${task.id}`} className="ml-1 font-medium text-brand-600 hover:underline">
              View task
            </Link>
          )}
        </div>
      )
  }
}
