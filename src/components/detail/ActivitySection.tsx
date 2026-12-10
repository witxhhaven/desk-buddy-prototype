import { ChevronDown, Paperclip, X } from 'lucide-react'
import { useState } from 'react'
import { useApp } from '../../store/appStore'
import type { Task } from '../../types'
import { Button } from '../ui/Button'
import { ActivityTimeline } from './ActivityTimeline'

const MOCK_FILES = ['Meeting_notes_1Dec.docx', 'Screenshot 2025-12-01.png', 'Draft_v2.pdf']

/** "Add an update, attach a file or link…" composer (UT-06). Attaching adds a mock file. */
export function ActivityComposer({ taskId }: { taskId: string }) {
  const post = useApp((s) => s.postComment)
  const [text, setText] = useState('')
  const [files, setFiles] = useState<string[]>([])

  const submit = () => {
    if (!text.trim() && files.length === 0) return
    post(taskId, text.trim() || 'Attached a file', files)
    setText('')
    setFiles([])
  }

  return (
    <div className="rounded-xl border border-line bg-white px-3 py-2 focus-within:border-brand-400 focus-within:ring-2 focus-within:ring-brand-100">
      <div className="flex items-center gap-2">
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && submit()}
          placeholder="Add an update, attach a file or link…"
          className="h-8 flex-1 text-[13px] placeholder:text-ink-400 focus:outline-none"
        />
        <button
          type="button"
          aria-label="Attach a file"
          onClick={() => setFiles((f) => [...f, MOCK_FILES[f.length % MOCK_FILES.length]])}
          className="rounded p-1 text-ink-500 hover:bg-surface"
        >
          <Paperclip className="size-4" />
        </button>
        <Button size="sm" onClick={submit} disabled={!text.trim() && files.length === 0}>
          Post
        </Button>
      </div>
      {files.length > 0 && (
        <div className="flex flex-wrap gap-1.5 pt-1 pb-1">
          {files.map((f, i) => (
            <span key={`${f}-${i}`} className="inline-flex items-center gap-1 rounded bg-surface px-2 py-0.5 text-xs ring-1 ring-line">
              {f}
              <button type="button" aria-label={`Remove ${f}`} onClick={() => setFiles((all) => all.filter((_, j) => j !== i))}>
                <X className="size-3 text-ink-400" />
              </button>
            </span>
          ))}
        </div>
      )}
    </div>
  )
}

export function ActivitySection({ task }: { task: Task }) {
  const [newestFirst, setNewestFirst] = useState(true)
  return (
    <section>
      <div className="mb-2.5 flex items-center justify-between">
        <h3 className="text-[15px] font-semibold">Activity</h3>
        <button type="button" onClick={() => setNewestFirst((v) => !v)} className="inline-flex items-center gap-1.5 text-[13px] text-ink-500 hover:text-ink-900">
          {newestFirst ? 'Newest first' : 'Oldest first'}
          <ChevronDown className="size-3.5" />
        </button>
      </div>
      <ActivityComposer taskId={task.id} />
      <ActivityTimeline task={task} newestFirst={newestFirst} />
    </section>
  )
}
