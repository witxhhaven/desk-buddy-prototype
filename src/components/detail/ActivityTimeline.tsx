import type { ReactNode } from 'react'
import { getPerson } from '../../data/people'
import { formatStamp } from '../../lib/time'
import { cn } from '../../lib/utils'
import type { ActivityItem, SourceId, Task } from '../../types'
import { Avatar, DeskAvatar } from '../ui/Avatar'
import { TaskFileChip } from '../files/TaskFileChip'
import { Chip, FileChip, SourceChip } from '../ui/Chip'
import { AgentActivityBody, agentHeadline, SuggestionBanner } from './AgentActivity'

function Row({ avatar, actor, verb, at, children, last }: { avatar: ReactNode; actor: string; verb: ReactNode; at: number; children?: ReactNode; last?: boolean }) {
  return (
    <li className="relative flex gap-3 pb-5">
      {!last && <span className="absolute top-7 bottom-0 left-[11px] w-px bg-line" aria-hidden />}
      <div className="relative z-10 pt-0.5">{avatar}</div>
      <div className="min-w-0 flex-1">
        <div className="flex items-start gap-3">
          <p className="flex-1 text-[13px] leading-6 text-ink-700">
            <span className="font-semibold text-ink-900">{actor}</span> {verb}
          </p>
          <time className="shrink-0 pt-0.5 text-xs text-ink-400">{formatStamp(at)}</time>
        </div>
        {children && <div className="mt-1.5">{children}</div>}
      </div>
    </li>
  )
}

function Chips({ chips }: { chips?: { label: string; tone?: 'brand' | 'green' | 'amber' | 'neutral' }[] }) {
  if (!chips?.length) return null
  return (
    <div className="flex flex-wrap gap-1.5">
      {chips.map((c) => (
        <Chip key={c.label} tone={c.tone}>
          {c.label}
        </Chip>
      ))}
    </div>
  )
}

/** Quoted evidence from the source of truth, with no link to the source (PRD V1). */
export function EvidenceQuote({ quote, attachments, task }: { quote: string; attachments?: string[]; task?: Task }) {
  return (
    <div className="rounded-xl bg-surface p-3">
      <blockquote className="border-l-2 border-brand-600 pl-3 text-sm leading-relaxed text-ink-900">“{quote}”</blockquote>
      {attachments && attachments.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-1.5">
          {attachments.map((a) => (task ? <TaskFileChip key={a} task={task} name={a} prefer="source" /> : <FileChip key={a} name={a} />))}
        </div>
      )}
    </div>
  )
}

function ItemView({ item, task, last }: { item: ActivityItem; task: Task; last: boolean }) {
  const me = getPerson('me')
  switch (item.kind) {
    case 'source_message': {
      const p = getPerson(item.personId)
      return (
        <Row
          last={last}
          at={item.at}
          avatar={<Avatar initials={p.initials} />}
          actor={p.shortName}
          verb={
            <>
              {item.verb} <SourceChip source={item.source} className="align-middle" />
            </>
          }
        >
          <EvidenceQuote quote={item.quote} attachments={item.attachments} task={task} />
        </Row>
      )
    }
    case 'created':
      return (
        <Row last={last} at={item.at} avatar={item.by === 'desk' ? <DeskAvatar /> : <Avatar initials={me.initials} />} actor={item.by === 'desk' ? 'Desk' : 'You'} verb={item.text}>
          <Chips chips={item.chips} />
        </Row>
      )
    case 'assigned':
      return (
        <Row last={last} at={item.at} avatar={<Avatar initials={me.initials} />} actor="You" verb="assigned this to Desk Buddy">
          <Chips chips={item.chips} />
        </Row>
      )
    case 'agent':
      return (
        <Row last={last} at={item.at} avatar={<DeskAvatar />} actor="Desk" verb={agentHeadline(task)}>
          <AgentActivityBody task={task} />
        </Row>
      )
    case 'approved_send':
      return <Row last={last} at={item.at} avatar={<Avatar initials={me.initials} />} actor="You" verb="approved for Desk to send and mark as complete" />
    case 'sent_complete':
      return (
        <Row
          last={last}
          at={item.at}
          avatar={<DeskAvatar />}
          actor="Desk"
          verb={
            <>
              sent your reply to {item.to} in <SourceChip source={channelSource(item.channel)} /> and marked as complete
            </>
          }
        >
          <div className="flex flex-col items-start gap-1.5">
            <Chip tone="green">To do → Completed</Chip>
            {item.attachment && <TaskFileChip task={task} name={item.attachment} prefer="desk" />}
          </div>
        </Row>
      )
    case 'comment':
      return (
        <Row last={last} at={item.at} avatar={<Avatar initials={me.initials} />} actor="You" verb="posted an update">
          <div className="rounded-xl border border-line px-3 py-2 text-sm whitespace-pre-line">{item.text}</div>
          {item.attachments && item.attachments.length > 0 && (
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {item.attachments.map((a) => (
                <FileChip key={a} name={a} />
              ))}
            </div>
          )}
        </Row>
      )
    case 'change':
      return (
        <Row last={last} at={item.at} avatar={item.by === 'desk' ? <DeskAvatar /> : <Avatar initials={me.initials} />} actor={item.by === 'desk' ? 'Desk' : 'You'} verb={item.text}>
          <Chips chips={item.chips} />
        </Row>
      )
  }
}

/** Reply channels are stored as labels ('Outlook', 'Teams', 'Slack'); show them with the same chip as source messages. */
function channelSource(channel: string): SourceId {
  const c = channel.toLowerCase()
  if (c.startsWith('teams')) return 'teams'
  if (c.startsWith('slack') || c.startsWith('#')) return 'slack'
  return 'outlook'
}

export function ActivityTimeline({ task, newestFirst }: { task: Task; newestFirst: boolean }) {
  // Same timestamp: the person's original message always counts as earlier than what Desk did with it.
  const rank = (x: { kind: string }) => (x.kind === 'source_message' ? 0 : 1)
  const items = [...task.activity].sort((a, b) => {
    const d = a.at - b.at || rank(a) - rank(b)
    return newestFirst ? -d : d
  })
  const showSuggestion =
    task.status === 'todo' && task.createdBy === 'desk' && task.agent.state === 'idle' && !task.suggestionDismissed

  return (
    <>
      {/* The suggestion sits between the update box and the timeline, not inside a node. */}
      {showSuggestion && (
        <div className="mt-4">
          <SuggestionBanner task={task} />
        </div>
      )}
      <ol className={cn('mt-5')}>
        {items.map((item, i) => (
          <ItemView key={item.id} item={item} task={task} last={i === items.length - 1} />
        ))}
      </ol>
    </>
  )
}
