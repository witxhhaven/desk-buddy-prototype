import { Pencil } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { cn } from '../../lib/utils'
import type { ReplyDraft, Task } from '../../types'
import { TaskFileChip } from '../files/TaskFileChip'
import { Button } from '../ui/Button'
import { FileChip } from '../ui/Chip'

/** "DRAFT REPLY · OUTLOOK" card (BB-10, BB-11). The body can be edited by hand before sending. */
export function DraftReplyCard({
  reply,
  actions,
  onEdit,
  attachmentSuffix,
  superseded,
  className,
  task,
}: {
  reply: ReplyDraft
  actions?: ReactNode
  onEdit?: (body: string) => void
  attachmentSuffix?: string
  superseded?: boolean
  className?: string
  /** When given, the attachment chip opens the file preview. */
  task?: Task
}) {
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(reply.body)

  return (
    <div className={cn('rounded-xl border border-line bg-white p-4', superseded && 'opacity-60', className)}>
      <div className="flex items-start justify-between gap-3 border-b border-line pb-3">
        <div>
          <div className="text-[11px] font-medium tracking-wide text-ink-500 uppercase">
            Draft reply · {reply.channel}
            {superseded && ' · superseded'}
          </div>
          <div className="mt-1 text-[13px] text-ink-700">
            To: {reply.to} <span className="mx-1 text-ink-300">·</span> {reply.subject}
          </div>
        </div>
        {onEdit && !editing && !superseded && (
          <Button
            size="xs"
            variant="ghost"
            icon={<Pencil className="size-3" />}
            onClick={() => {
              setDraft(reply.body)
              setEditing(true)
            }}
          >
            Edit
          </Button>
        )}
      </div>

      {editing ? (
        <div className="pt-3">
          <textarea
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            rows={Math.min(14, draft.split('\n').length + 2)}
            className="w-full resize-none rounded-lg border border-brand-400 p-3 text-sm leading-relaxed ring-2 ring-brand-100 outline-none"
          />
          <div className="mt-2 flex justify-end gap-2">
            <Button size="xs" onClick={() => setEditing(false)}>
              Cancel
            </Button>
            <Button
              size="xs"
              variant="primary"
              onClick={() => {
                onEdit?.(draft)
                setEditing(false)
              }}
            >
              Save draft
            </Button>
          </div>
        </div>
      ) : (
        <div className="pt-3 text-sm leading-relaxed whitespace-pre-line text-ink-900">{reply.body}</div>
      )}

      {reply.attachment &&
        (task ? (
          <TaskFileChip task={task} name={reply.attachment} prefer="desk" suffix={attachmentSuffix} className="mt-3" />
        ) : (
          <FileChip name={reply.attachment} suffix={attachmentSuffix} className="mt-3" />
        ))}
      {actions && !editing && <div className="mt-4 flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  )
}
